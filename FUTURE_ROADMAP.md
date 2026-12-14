# KACEA Future Roadmap

Prioritize market validation and safe enquiry handling before building a full platform. Every phase after the local project requires review; account setup, paid services, publishing, and production deployment require separate approval.

## Phase 0 — Organize and validate locally (current)

- Keep the website and course pages stable.
- Maintain Worker/D1 enquiry intake, unique references, duplicate protection, status reporting, and mocked Resend tests.
- Document environment, privacy, cost limits, and unknown academy details.
- Close the launch gaps: rate limiting, privacy notice, retention/deletion process, production config, backup/recovery, monitoring, and admin access plan.

## Phase 1 — Small public website launch (after owner approval)

- Select hosting and API origins; use HTTPS and exact CORS allow-list.
- Configure free Cloudflare Worker/D1 and Resend Free only after checking provider billing choices. Do not enable pay-as-you-go or automatic billing.
- Verify a sender domain, add the API key as a Worker secret, optionally configure administrator notifications.
- Add rate limiting and operational alerts; set spending/quota notifications if available.
- Review privacy notice/consent and choose retention/deletion procedure. Test with synthetic records, then owner-controlled end-to-end test.
- Publish only after explicit approval.

## Phase 2 — Enquiry operations

- Add a small authenticated admin view or secure export for enquiry triage, with role separation, audit trail, and deletion controls.
- Add enquiry lifecycle statuses (new, contacted, qualified, closed) and internal notes only if the academy needs them.
- Avoid collecting more student data than required for each stage.

## Phase 3 — Official communication integrations (optional)

- WhatsApp: official WhatsApp Business Platform/API only, approved templates as required, opt-in per purpose, opt-out handling, consent timestamp/source, delivery webhooks and idempotent jobs. Confirm actual costs and account policy before setup.
- Phone: compliant provider selected only after reviewing local calling rules, consent, caller identity, quiet hours, opt-out, retry limits, and provider rates. Explicit call consent must be captured before scheduling or dialing.
- Implement each as a backend adapter/outbox consumer; never couple provider SDKs to the web/mobile form.

## Phase 4 — Course catalogue and enrolment

- Move course catalogue to a backend-owned/API-readable source if staff need to manage it dynamically; otherwise keep versioned config/static data.
- Define enrolment eligibility, batch capacity, confirmation, cancellation, and refund policies before an enrolment API.
- Add authenticated profiles only when a real student workflow requires them.

## Phase 5 — Learning platform

- Add authentication and student profiles with least privilege and account recovery.
- Add learning progress, materials, attendance, assessments, and certificates based on the actual teaching model.
- Define educator/admin roles, access logs, retention, and support procedures.

## Phase 6 — Payments and mobile app

- Payment: select a compliant provider only after explicit cost/terms review. Redirect/host card entry with provider; do not store card numbers or security codes. Store payment references and status only.
- Mobile: build React Native or Flutter client against the same documented, versioned API after market demand and workflows are validated. Reuse authentication, profile, catalogue, enquiry, enrolment, payment-state, and learning-progress APIs; do not duplicate business rules in the app.
- Add API contract/versioning and integration tests before external mobile clients depend on it.

## Decision gates

- No purchase, paid service, billing activation, provider account creation, public repository, or production deployment without owner approval.
- Before any API change affecting clients, add contract tests and a migration/compatibility plan.
- Review current official pricing and terms at each provider decision; free-tier limits change over time.

## Cost envelope reviewed for planning

As checked 15 December 2026, Resend Free lists $0/month, 3,000 emails/month and 100/day; Cloudflare Workers Free lists 100,000 requests/day; Cloudflare D1 on Workers Free lists 5 million rows read/day, 100,000 rows written/day and 5 GB total storage. Reaching Cloudflare free daily D1 read/write limits causes queries to fail until reset; Resend paid overages are available only on paid subscriptions. Keep the service on free plans and stop at quota rather than enabling paid usage. A domain, telephony, official WhatsApp usage, payments, and advanced LMS may cost extra later. See [environment/cost setup](ENVIRONMENT_SETUP.md) for official links. These current limits can change.
