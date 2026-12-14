import { validReferenceId, validSubmissionKey, validateEnquiry } from './validation.js'
import { sendWithResend } from './resend.js'
import { createD1Store } from './d1-store.js'

const LOCAL_ORIGINS = ['http://127.0.0.1:5173', 'http://localhost:5173']
const MAX_BODY_BYTES = 16_384
const RETRY_LIMIT = 4

const json = (body, status, corsHeaders = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...corsHeaders },
})

const logEvent = (logger, event, data = {}) => logger(JSON.stringify({ service: 'kacea-enquiry-api', event, ...data }))

function corsFor(request, env) {
  const origin = request.headers.get('Origin')
  const configured = typeof env.ALLOWED_ORIGINS === 'string' && env.ALLOWED_ORIGINS.trim()
    ? env.ALLOWED_ORIGINS.split(',').map(value => value.trim()).filter(Boolean)
    : LOCAL_ORIGINS
  if (origin && !configured.includes(origin)) return { allowed: false, headers: {} }
  return {
    allowed: true,
    headers: origin ? {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key',
      'Access-Control-Max-Age': '600',
      Vary: 'Origin',
    } : {},
  }
}

function statuses(status) {
  const publicStatus = value => value === 'sending' ? 'pending' : value || 'not_configured'
  return { emailStatus: publicStatus(status?.student_email_status), adminNotificationStatus: publicStatus(status?.admin_email_status) }
}

async function deliverDueJobs(store, env, sendEmail, logger, now, enquiryId) {
  const ids = enquiryId
    ? [`${enquiryId}/student`, `${enquiryId}/admin`]
    : await store.listDueJobs(now, 25)
  for (const id of ids) {
    const job = await store.claimJob(id, now)
    if (!job) continue
    const kind = job.kind
    const result = await sendEmail({ id: job.job_id, kind, attempt: job.attempt_count }, job, env)
    if (result.ok) {
      await store.markAccepted(job.job_id, result.providerId, Date.now())
      logEvent(logger, 'email_accepted', { referenceId: job.reference_id, kind, attempt: job.attempt_count })
    } else {
      const retrying = await store.markFailure(job.job_id, job.attempt_count, result.code || 'provider_error', result.retryable === true, Date.now())
      logEvent(logger, 'email_failed', { referenceId: job.reference_id, kind, attempt: job.attempt_count, code: result.code || 'provider_error', retrying })
    }
  }
}

export async function handleApiRequest(request, env, ctx = {}, dependencies = {}) {
  const cors = corsFor(request, env)
  if (!cors.allowed) return json({ error: 'origin_not_allowed' }, 403)
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors.headers })
  const store = dependencies.store || (env.DB ? createD1Store(env.DB) : null)
  const logger = dependencies.logger || (line => console.log(line))
  const sendEmail = dependencies.sendEmail || ((job, enquiry, bindings) => sendWithResend(job, enquiry, bindings))

  if (request.method === 'POST' && new URL(request.url).pathname === '/api/enquiries') {
    if (!store) return json({ error: 'storage_unavailable' }, 503, cors.headers)
    const rateLimiter = dependencies.rateLimiter || env.ENQUIRY_RATE_LIMITER
    if (!rateLimiter || typeof rateLimiter.limit !== 'function') return json({ error: 'rate_limiter_unavailable' }, 503, cors.headers)
    let rateLimit
    try {
      rateLimit = await rateLimiter.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' })
    } catch {
      logEvent(logger, 'rate_limit_check_failed')
      return json({ error: 'rate_limit_unavailable' }, 503, cors.headers)
    }
    if (!rateLimit?.success) return json({ error: 'rate_limit_exceeded' }, 429, { ...cors.headers, 'Retry-After': '60' })
    const declaredSize = Number(request.headers.get('Content-Length') || 0)
    if (declaredSize > MAX_BODY_BYTES) return json({ error: 'request_too_large' }, 413, cors.headers)
    const submissionKey = request.headers.get('Idempotency-Key')
    if (!validSubmissionKey(submissionKey)) return json({ error: 'invalid_submission_key' }, 400, cors.headers)
    if (!request.headers.get('Content-Type')?.toLowerCase().includes('application/json')) return json({ error: 'content_type_must_be_json' }, 415, cors.headers)

    let raw
    try {
      const text = await request.text()
      if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) return json({ error: 'request_too_large' }, 413, cors.headers)
      raw = JSON.parse(text)
    } catch {
      return json({ error: 'invalid_json' }, 400, cors.headers)
    }
    const validated = validateEnquiry(raw)
    if (!validated.ok) return json({ error: 'validation_error', fields: validated.fields }, 422, cors.headers)

    const now = Date.now()
    const recordId = dependencies.uuid ? dependencies.uuid() : crypto.randomUUID()
    const providerConfigured = Boolean(env.RESEND_API_KEY?.trim() && env.EMAIL_FROM?.trim())
    const adminEmail = typeof env.ADMIN_EMAIL === 'string' ? env.ADMIN_EMAIL.trim() : ''
    const adminConfigured = providerConfigured && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)
    let saved
    try {
      saved = await store.createEnquiry(validated.value, submissionKey, recordId, now, providerConfigured, adminConfigured)
    } catch (error) {
      logEvent(logger, 'enquiry_storage_failed', { code: typeof error?.code === 'string' ? error.code.slice(0, 64) : 'database_error' })
      return json({ error: 'enquiry_not_saved' }, 503, cors.headers)
    }
    if (saved.conflict) return json({ error: 'submission_key_conflict' }, 409, cors.headers)
    if (saved.created && providerConfigured) {
      const task = deliverDueJobs(store, env, sendEmail, logger, now, saved.enquiry.id)
        .catch(error => logEvent(logger, 'email_dispatch_failed', { referenceId: saved.enquiry.reference_id, code: typeof error?.code === 'string' ? error.code.slice(0, 64) : 'dispatch_error' }))
      if (typeof ctx.waitUntil === 'function') ctx.waitUntil(task)
      else await task
    }
    let current
    try {
      current = await store.getPublicStatus(saved.enquiry.reference_id)
    } catch (error) {
      logEvent(logger, 'email_status_lookup_failed', { referenceId: saved.enquiry.reference_id, code: typeof error?.code === 'string' ? error.code.slice(0, 64) : 'database_error' })
      current = { student_email_status: providerConfigured ? 'pending' : 'not_configured', admin_email_status: adminConfigured ? 'pending' : 'not_configured' }
    }
    logEvent(logger, saved.created ? 'enquiry_saved' : 'duplicate_submission', { referenceId: saved.enquiry.reference_id, emailStatus: current?.student_email_status || 'not_configured' })
    return json({ accepted: true, referenceId: saved.enquiry.reference_id, ...statuses(current) }, saved.created ? 202 : 200, cors.headers)
  }

  const statusMatch = request.method === 'GET' && new URL(request.url).pathname.match(/^\/api\/enquiries\/(KACEA-[0-9A-F-]{36})\/status$/i)
  if (statusMatch) {
    if (!store) return json({ error: 'storage_unavailable' }, 503, cors.headers)
    const referenceId = statusMatch[1].toUpperCase()
    if (!validReferenceId(referenceId)) return json({ error: 'invalid_reference' }, 400, cors.headers)
    const status = await store.getPublicStatus(referenceId)
    return status ? json({ referenceId, ...statuses(status) }, 200, cors.headers) : json({ error: 'not_found' }, 404, cors.headers)
  }
  return json({ error: 'not_found' }, 404, cors.headers)
}

export async function runScheduledRetries(env, dependencies = {}) {
  if (!env.DB || !env.RESEND_API_KEY?.trim() || !env.EMAIL_FROM?.trim()) return
  const store = dependencies.store || createD1Store(env.DB)
  const logger = dependencies.logger || (line => console.log(line))
  const sendEmail = dependencies.sendEmail || ((job, enquiry, bindings) => sendWithResend(job, enquiry, bindings))
  await deliverDueJobs(store, env, sendEmail, logger, Date.now())
}

export const retryPolicy = { maxAttempts: RETRY_LIMIT, delaysMs: [60_000, 300_000, 1_800_000] }
