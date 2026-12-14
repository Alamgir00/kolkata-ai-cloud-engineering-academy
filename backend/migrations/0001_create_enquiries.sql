CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL UNIQUE,
  submission_key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  course TEXT NOT NULL,
  learning_mode TEXT NOT NULL,
  experience_level TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  consent_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS email_jobs (
  id TEXT PRIMARY KEY,
  enquiry_id TEXT NOT NULL REFERENCES enquiries(id),
  kind TEXT NOT NULL CHECK (kind IN ('student', 'admin')),
  status TEXT NOT NULL CHECK (status IN ('pending', 'sending', 'retrying', 'accepted', 'not_configured', 'failed')),
  attempt_count INTEGER NOT NULL DEFAULT 0,
  next_attempt_at INTEGER,
  lease_until INTEGER,
  provider_id TEXT,
  last_error_code TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE (enquiry_id, kind)
);

CREATE INDEX IF NOT EXISTS email_jobs_due_idx ON email_jobs(status, next_attempt_at);
