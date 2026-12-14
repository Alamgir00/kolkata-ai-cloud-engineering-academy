import { makeEmail } from './email-template.js'

const safeProviderCode = value => typeof value === 'string' && /^[a-z0-9_-]{1,64}$/i.test(value) ? value : 'provider_error'

export async function sendWithResend(job, enquiry, env, fetchImpl = fetch) {
  const apiKey = typeof env.RESEND_API_KEY === 'string' ? env.RESEND_API_KEY.trim() : ''
  const from = typeof env.EMAIL_FROM === 'string' ? env.EMAIL_FROM.trim() : ''
  if (!apiKey || !from) return { ok: false, configured: false, code: 'provider_not_configured' }
  const adminEmail = typeof env.ADMIN_EMAIL === 'string' ? env.ADMIN_EMAIL.trim() : ''
  const message = makeEmail(job.kind, enquiry, from, adminEmail)
  const idempotencyKey = `kacea/${job.kind}/${enquiry.reference_id}`

  let response
  try {
    response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(message),
    })
  } catch {
    return { ok: false, configured: true, retryable: true, code: 'provider_unreachable' }
  }

  let body = {}
  try { body = await response.json() } catch { /* provider response is intentionally not logged */ }
  if (response.ok && typeof body.id === 'string') return { ok: true, providerId: body.id }
  const code = safeProviderCode(body?.name || body?.code)
  return { ok: false, configured: true, retryable: response.status === 429 || response.status >= 500, code }
}
