const RETRY_LIMIT = 4

const sameSubmission = (row, input) => row.name === input.name
  && row.mobile === input.mobile
  && row.email === input.email
  && row.course === input.course
  && row.learning_mode === input.learningMode
  && row.experience_level === input.experienceLevel
  && row.message === input.message

export function createD1Store(db) {
  async function getByKey(key) {
    return db.prepare('SELECT * FROM enquiries WHERE submission_key = ?').bind(key).first()
  }

  async function getById(id) {
    return db.prepare('SELECT * FROM enquiries WHERE id = ?').bind(id).first()
  }

  return {
    async createEnquiry(input, submissionKey, referenceId, now, emailConfigured, adminConfigured) {
      const existing = await getByKey(submissionKey)
      if (existing) return { created: false, conflict: !sameSubmission(existing, input), enquiry: existing }

      const id = referenceId
      const when = new Date(now).toISOString()
      await db.batch([
        db.prepare(`INSERT INTO enquiries
          (id, reference_id, submission_key, name, mobile, email, course, learning_mode, experience_level, message, consent_at, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(submission_key) DO NOTHING`)
          .bind(id, `KACEA-${referenceId.toUpperCase()}`, submissionKey, input.name, input.mobile, input.email, input.course, input.learningMode, input.experienceLevel, input.message, when, when),
        db.prepare(`INSERT OR IGNORE INTO email_jobs (id, enquiry_id, kind, status, next_attempt_at, updated_at)
          SELECT ?, id, 'student', ?, ?, ? FROM enquiries WHERE id = ? AND submission_key = ?`)
          .bind(`${id}/student`, emailConfigured ? 'pending' : 'not_configured', emailConfigured ? now : null, when, id, submissionKey),
        db.prepare(`INSERT OR IGNORE INTO email_jobs (id, enquiry_id, kind, status, next_attempt_at, updated_at)
          SELECT ?, id, 'admin', ?, ?, ? FROM enquiries WHERE id = ? AND submission_key = ?`)
          .bind(`${id}/admin`, adminConfigured ? 'pending' : 'not_configured', adminConfigured ? now : null, when, id, submissionKey),
      ])

      const stored = await getByKey(submissionKey)
      if (!stored) throw new Error('database_insert_failed')
      return { created: stored.id === id, conflict: !sameSubmission(stored, input), enquiry: stored }
    },

    async getPublicStatus(referenceId) {
      const row = await db.prepare(`SELECT e.reference_id,
        (SELECT status FROM email_jobs WHERE enquiry_id = e.id AND kind = 'student') AS student_email_status,
        (SELECT status FROM email_jobs WHERE enquiry_id = e.id AND kind = 'admin') AS admin_email_status
        FROM enquiries e WHERE e.reference_id = ?`).bind(referenceId).first()
      return row || null
    },

    async listDueJobs(now, limit = 25) {
      const result = await db.prepare(`SELECT id FROM email_jobs
        WHERE status IN ('pending', 'retrying') AND attempt_count < ?
          AND next_attempt_at <= ? AND (lease_until IS NULL OR lease_until <= ?)
        ORDER BY next_attempt_at LIMIT ?`).bind(RETRY_LIMIT, now, now, limit).all()
      return (result.results || []).map(row => row.id)
    },

    async claimJob(jobId, now, leaseMs = 60_000) {
      const result = await db.prepare(`UPDATE email_jobs
        SET status = 'sending', attempt_count = attempt_count + 1, lease_until = ?, updated_at = ?
        WHERE id = ? AND status IN ('pending', 'retrying') AND attempt_count < ?
          AND next_attempt_at <= ? AND (lease_until IS NULL OR lease_until <= ?)`)
        .bind(now + leaseMs, new Date(now).toISOString(), jobId, RETRY_LIMIT, now, now).run()
      if (!result.meta?.changes) return null
      return db.prepare(`SELECT j.id AS job_id, j.kind, j.attempt_count, e.* FROM email_jobs j
        JOIN enquiries e ON e.id = j.enquiry_id WHERE j.id = ?`).bind(jobId).first()
    },

    async markAccepted(jobId, providerId, now) {
      await db.prepare(`UPDATE email_jobs SET status = 'accepted', provider_id = ?, last_error_code = NULL,
        lease_until = NULL, next_attempt_at = NULL, updated_at = ? WHERE id = ?`)
        .bind(providerId, new Date(now).toISOString(), jobId).run()
    },

    async markFailure(jobId, attempt, code, retryable, now) {
      const canRetry = retryable && attempt < RETRY_LIMIT
      const delayMs = [60_000, 300_000, 1_800_000][Math.max(0, attempt - 1)] || 1_800_000
      await db.prepare(`UPDATE email_jobs SET status = ?, last_error_code = ?, lease_until = NULL,
        next_attempt_at = ?, updated_at = ? WHERE id = ?`)
        .bind(canRetry ? 'retrying' : 'failed', code, canRetry ? now + delayMs : null, new Date(now).toISOString(), jobId).run()
      return canRetry
    },
  }
}
