# Privacy and Data Handling

This is an engineering inventory and launch checklist, not a published privacy notice or legal determination. Before collecting real student data, the academy must review the notice and choose an appropriate lawful basis, retention period, contact route, and deletion process for its operating location.

## Current collection

The enquiry endpoint currently accepts and stores:

- Name
- Mobile number
- Email address
- Selected course (or a not-selected/demo value)
- Preferred learning mode and experience level
- Optional free-text message (maximum 2,000 characters)
- Boolean response/storage consent and timestamp
- Random enquiry/reference ID, idempotency key, and creation time
- Email job status, attempt count, provider message ID on accepted response, and sanitized error code

It does not request identity documents, payment card data, passwords, student accounts, or marketing consent. The browser form consent currently says the details may be stored and used to respond to the enquiry. This does not grant WhatsApp marketing or phone-call consent. Separate, explicit, optional consent fields and recorded timestamps/wording are required before activating those channels.

## Data flow and safeguards present

- Browser input constraints are backed by Worker-side allow-list validation, length bounds, JSON/content type checks, and a 16 KiB request limit.
- SQL statements are parameterized. Unique database constraints and an idempotency key limit duplicate creation.
- The email HTML template escapes student-provided values.
- Provider keys remain backend-only. No email request is made when Resend key or sender is missing.
- Error logs avoid contact fields, message content, API keys, and raw provider responses. Reference IDs and sanitized error codes are used for operational correlation.
- The Worker rate-limit binding uses the connecting IP as a transient key and does not persist or log it. Current limit is 10 submissions/minute per IP per Cloudflare location; shared networks may share a bucket.
- The public email-status endpoint reveals job status for a random reference but returns no name, phone, email, or message.
- Production must use HTTPS. Local development is HTTP on loopback only.

## Gaps before real public enquiries

1. **Rate limiting / abuse prevention:** a platform-backed approximate per-IP limit is implemented. Before public exposure, validate the threshold, account for shared networks, monitor abuse, and decide whether stricter or additional controls are needed. CORS is not abuse prevention.
2. **Retention and deletion:** no retention period, scheduled purge, user deletion process, or admin deletion tool is implemented. Choose a justified period; implement tested deletion across enquiries, outbox rows, provider references/logs/backups as applicable.
3. **Privacy notice and consent records:** publish a reviewed notice identifying controller/contact, purpose, providers, retention, rights/request route, and cross-border processing as applicable. Store consent wording/version with timestamp. Consent must be granular for optional WhatsApp and phone automation.
4. **Access and recovery:** there is no admin console, authentication, backup policy, or restore test. Limit database/provider access and establish recoverability before launch.
5. **Monitoring:** set safe alerts for storage failures and failed delivery without including unnecessary student data.
6. **Production configuration:** production API, D1, exact CORS, secrets, and HTTPS are not configured or tested.

## Proposed retention/deletion plan to decide before launch

- Collect only what is necessary to respond and provide the requested course information.
- Define a specific retention interval for unanswered enquiries and a separate interval for enrolled students, based on the academy's operational and applicable legal requirements.
- Delete or de-identify expired enquiry records and related email jobs; define how backups and provider logs age out.
- Provide a human-reviewed process to locate/delete a record by reference or verified contact request. Do not make a public deletion endpoint that exposes records.
- Document how accidental disclosure, access revocation, and provider incidents are handled.

No period is invented here. The owner should select/review it before launch.

## Logging and incident handling

Current logs contain event name, reference ID, channel type, retry attempt, sanitized provider error code, and outcome. They should never contain request bodies, email/phone values, secrets, or full provider responses. Confirm provider log retention and access controls during account setup. Rotate exposed credentials immediately through the provider console if a secret is ever accidentally published; never post the replacement in chat.
