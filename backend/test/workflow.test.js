import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { createD1Store } from '../src/d1-store.js'
import { makeEmail } from '../src/email-template.js'
import { sendWithResend } from '../src/resend.js'
import { handleApiRequest } from '../src/workflow.js'
import { validateEnquiry } from '../src/validation.js'

class LocalStatement {
  constructor(database, sql, values = []) { this.database = database; this.sql = sql; this.values = values }
  bind(...values) { return new LocalStatement(this.database, this.sql, values) }
  first() { return this.database.prepare(this.sql).get(...this.values) || null }
  all() { return { results: this.database.prepare(this.sql).all(...this.values) } }
  run() {
    const result = this.database.prepare(this.sql).run(...this.values)
    return { meta: { changes: Number(result.changes) } }
  }
}

class LocalD1 {
  constructor() {
    this.database = new DatabaseSync(':memory:')
    this.database.exec(readFileSync(new URL('../migrations/0001_create_enquiries.sql', import.meta.url), 'utf8'))
  }
  prepare(sql) { return new LocalStatement(this.database, sql) }
  async batch(statements) {
    this.database.exec('BEGIN')
    try {
      const results = statements.map(statement => statement.run())
      this.database.exec('COMMIT')
      return results
    } catch (error) {
      this.database.exec('ROLLBACK')
      throw error
    }
  }
  close() { this.database.close() }
}

const validInput = {
  name: 'Test Student', mobile: '+919876543210', email: 'student@example.test',
  course: 'AI Engineering with Python', learningMode: 'Online', experienceLevel: 'Beginner',
  message: 'Please send course information.', consent: true,
}
const validKey = 'student-form-key-0001'
const referenceUuid = '123e4567-e89b-42d3-a456-426614174000'
const allowRateLimit = { limit: async () => ({ success: true }) }

function request(input = validInput, key = validKey) {
  return new Request('http://worker.local/api/enquiries', {
    method: 'POST',
    headers: { Origin: 'http://127.0.0.1:5173', 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(input),
  })
}

test('backend validates required fields, consent, course, mobile and message length', () => {
  assert.equal(validateEnquiry(validInput).ok, true)
  assert.equal(validateEnquiry({ ...validInput, course: 'Advanced AI Engineering' }).ok, true)
  assert.equal(validateEnquiry({ ...validInput, course: 'Production AI Engineering' }).ok, true)
  assert.equal(validateEnquiry({ ...validInput, course: 'Advanced AI Engineering' }).ok, true)
  assert.equal(validateEnquiry({ ...validInput, course: 'Production AI Engineering' }).ok, true)
  assert.equal(validateEnquiry({ ...validInput, mobile: '123456789' }).fields.mobile !== undefined, true)
  assert.equal(validateEnquiry({ ...validInput, consent: false }).fields.consent !== undefined, true)
  assert.equal(validateEnquiry({ ...validInput, course: 'Invented program' }).fields.course !== undefined, true)
  assert.equal(validateEnquiry({ ...validInput, message: 'x'.repeat(2001) }).fields.message !== undefined, true)
})

test('D1 store writes an enquiry and two email jobs, then deduplicates the same key', async () => {
  const db = new LocalD1()
  const store = createD1Store(db)
  const first = await store.createEnquiry(validInput, validKey, referenceUuid, Date.now(), true, false)
  const duplicate = await store.createEnquiry(validInput, validKey, 'different-reference', Date.now(), true, false)
  const rowCount = db.database.prepare('SELECT COUNT(*) AS n FROM enquiries').get().n
  assert.equal(first.created, true)
  assert.equal(first.enquiry.reference_id, `KACEA-${referenceUuid.toUpperCase()}`)
  assert.equal(duplicate.created, false)
  assert.equal(duplicate.conflict, false)
  assert.equal(duplicate.enquiry.reference_id, first.enquiry.reference_id)
  assert.equal(rowCount, 1)
  assert.deepEqual({ ...await store.getPublicStatus(first.enquiry.reference_id) }, {
    reference_id: first.enquiry.reference_id,
    student_email_status: 'pending',
    admin_email_status: 'not_configured',
  })
  db.close()
})

test('confirmation email includes selected course and reference and escapes user content', () => {
  const message = makeEmail('student', {
    name: '<Student>', email: 'student@example.test', course: 'AI Engineering with Python',
    reference_id: 'KACEA-123E4567-E89B-42D3-A456-426614174000',
  }, 'KACEA <verified@example.test>')
  assert.match(message.subject, /KACEA-123E4567/)
  assert.match(message.text, /AI Engineering with Python/)
  assert.match(message.text, /KACEA-123E4567/)
  assert.match(message.html, /&lt;Student&gt;/)
  assert.deepEqual(message.to, ['student@example.test'])
})

test('unconfigured Resend never calls the provider', async () => {
  let calls = 0
  const result = await sendWithResend({ kind: 'student' }, {}, {}, async () => { calls++ })
  assert.deepEqual(result, { ok: false, configured: false, code: 'provider_not_configured' })
  assert.equal(calls, 0)
})

test('API stores first, returns a reference, accepts mocked email, and ignores duplicate retries', async () => {
  const db = new LocalD1()
  const store = createD1Store(db)
  const tasks = []
  const sent = []
  const logs = []
  const dependencies = {
    store, uuid: () => referenceUuid, logger: line => logs.push(line),
    rateLimiter: allowRateLimit,
    sendEmail: async (job, enquiry) => { sent.push({ job, enquiry }); return { ok: true, providerId: 'mock-message-1' } },
  }
  const env = { RESEND_API_KEY: 'mock-only-key', EMAIL_FROM: 'KACEA <verified@example.test>', ALLOWED_ORIGINS: 'http://127.0.0.1:5173' }
  const ctx = { waitUntil: task => tasks.push(task) }
  const response = await handleApiRequest(request(), env, ctx, dependencies)
  const body = await response.json()
  await Promise.all(tasks)
  const duplicate = await handleApiRequest(request(), env, ctx, dependencies)
  const duplicateBody = await duplicate.json()
  const statusResponse = await handleApiRequest(new Request(`http://worker.local/api/enquiries/${body.referenceId}/status`, { headers: { Origin: 'http://127.0.0.1:5173' } }), env, ctx, dependencies)
  const statusBody = await statusResponse.json()

  assert.equal(response.status, 202)
  assert.equal(body.accepted, true)
  assert.equal(body.emailStatus, 'pending')
  assert.match(body.referenceId, /^KACEA-/)
  assert.equal(duplicate.status, 200)
  assert.equal(duplicateBody.referenceId, body.referenceId)
  assert.equal(sent.length, 1)
  assert.equal(statusBody.emailStatus, 'accepted')
  assert.equal(db.database.prepare('SELECT COUNT(*) AS n FROM enquiries').get().n, 1)
  assert.equal(JSON.stringify(logs).includes(validInput.email), false)
  assert.equal(JSON.stringify(logs).includes(validInput.mobile), false)
  db.close()
})

test('missing provider stores the enquiry but sends no email and reports not configured', async () => {
  const db = new LocalD1()
  const store = createD1Store(db)
  let sendCount = 0
  const response = await handleApiRequest(request(), { ALLOWED_ORIGINS: 'http://127.0.0.1:5173' }, {}, {
    store, uuid: () => referenceUuid, sendEmail: async () => { sendCount++ }, logger: () => {}, rateLimiter: allowRateLimit,
  })
  const body = await response.json()
  assert.equal(response.status, 202)
  assert.equal(body.emailStatus, 'not_configured')
  assert.equal(body.adminNotificationStatus, 'not_configured')
  assert.equal(sendCount, 0)
  assert.equal(db.database.prepare('SELECT COUNT(*) AS n FROM enquiries').get().n, 1)
  db.close()
})

test('temporary provider failure is sanitized, recorded, and queued for retry', async () => {
  const db = new LocalD1()
  const store = createD1Store(db)
  const tasks = []
  const logs = []
  const env = { RESEND_API_KEY: 'mock-only-key', EMAIL_FROM: 'KACEA <verified@example.test>', ALLOWED_ORIGINS: 'http://127.0.0.1:5173' }
  const response = await handleApiRequest(request(), env, { waitUntil: task => tasks.push(task) }, {
    store, uuid: () => referenceUuid, logger: line => logs.push(line),
    rateLimiter: allowRateLimit,
    sendEmail: async () => ({ ok: false, retryable: true, code: 'mock_upstream_503' }),
  })
  const body = await response.json()
  await Promise.all(tasks)
  const status = await store.getPublicStatus(body.referenceId)
  const jobs = db.database.prepare('SELECT status, attempt_count, last_error_code FROM email_jobs WHERE kind = ?').all('student')
  assert.equal(body.emailStatus, 'pending')
  assert.equal(status.student_email_status, 'retrying')
  assert.equal(jobs[0].status, 'retrying')
  assert.equal(jobs[0].attempt_count, 1)
  assert.equal(jobs[0].last_error_code, 'mock_upstream_503')
  assert.equal(JSON.stringify(logs).includes(validInput.email), false)
  assert.equal(JSON.stringify(logs).includes(validInput.message), false)
  db.close()
})

test('Resend adapter sends a stable idempotency key through a mock fetch only', async () => {
  let captured
  const result = await sendWithResend(
    { id: `${referenceUuid}/student`, kind: 'student' },
    { name: validInput.name, email: validInput.email, course: validInput.course, reference_id: `KACEA-${referenceUuid.toUpperCase()}` },
    { RESEND_API_KEY: 'mock-only-key', EMAIL_FROM: 'KACEA <verified@example.test>' },
    async (url, options) => {
      captured = { url, options }
      return new Response(JSON.stringify({ id: 'mock-provider-id' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    },
  )
  assert.deepEqual(result, { ok: true, providerId: 'mock-provider-id' })
  assert.equal(captured.url, 'https://api.resend.com/emails')
  assert.equal(captured.options.headers['Idempotency-Key'], `kacea/student/KACEA-${referenceUuid.toUpperCase()}`)
  assert.equal(captured.options.headers.Authorization, 'Bearer mock-only-key')
})

test('API rejects a rate-limited request before storing or sending', async () => {
  const db = new LocalD1()
  let sendCount = 0
  const response = await handleApiRequest(request(), { ALLOWED_ORIGINS: 'http://127.0.0.1:5173' }, {}, {
    store: createD1Store(db), uuid: () => referenceUuid, logger: () => {},
    rateLimiter: { limit: async ({ key }) => { assert.equal(key, 'unknown'); return { success: false } } },
    sendEmail: async () => { sendCount++ },
  })
  assert.equal(response.status, 429)
  assert.equal(response.headers.get('Retry-After'), '60')
  assert.equal(db.database.prepare('SELECT COUNT(*) AS n FROM enquiries').get().n, 0)
  assert.equal(sendCount, 0)
  db.close()
})
