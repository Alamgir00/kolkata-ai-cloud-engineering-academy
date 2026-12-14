# KACEA Architecture

## Goals

- Launch a small website with low operating cost and a separately deployable API.
- Keep the enquiry contract independent of React so web, React Native, Flutter, or another client can call it.
- Add academy capabilities incrementally; avoid committing to a large LMS or paid platform before demand is validated.
- Keep secrets on the backend and keep optional communication channels behind adapters and explicit consent checks.

## Current system

```mermaid
flowchart LR
  Student --> Web[React + TypeScript static website]
  Web -->|POST /api/enquiries| Worker[Cloudflare Worker API]
  Worker -->|validate, dedupe, create reference| D1[(Cloudflare D1 enquiries + email jobs)]
  Worker -->|configured only| Resend[Resend email API]
  Worker -->|scheduled retry| Jobs[Worker cron trigger]
  Jobs --> D1
  Jobs --> Resend
```

The frontend is built with Vite and uses `VITE_ENQUIRY_API_URL` for an explicit API base URL; local development proxies `/api` to Wrangler. The Worker handles API requests and scheduled retries. D1 stores the enquiry and email outbox rows. The Resend adapter is called only when the backend API key and sender are both configured. D1 and the Worker are not provisioned remotely in this workspace; the Wrangler database ID is intentionally a placeholder.

### Current enquiry lifecycle

1. Frontend checks browser form constraints and submits JSON with an idempotency key and response/storage consent.
2. Worker enforces a 16 KiB request limit, checks CORS, validates fields against allowed course/options, and rejects missing consent.
3. D1 stores the enquiry once per submission key, generates a `KACEA-<UUID>` reference, and creates student/admin email job rows.
4. Worker returns the reference promptly. When Resend is not configured, email states are `not_configured` and the provider is never called.
5. When configured, the Worker submits a job to Resend using a stable idempotency key. The frontend can poll the public status endpoint.
6. Failures are logged with event, reference, channel, attempt and sanitized error code; retryable errors are scheduled with bounded attempts. A scheduled Worker trigger processes due jobs.

`accepted` means Resend accepted the API request; it is not proof that the inbox received or displayed it.

## Current endpoints

| Endpoint | Purpose | Authentication |
| --- | --- | --- |
| `POST /api/enquiries` | Validate, deduplicate, store enquiry and return reference/email states | Public; approximate per-IP Cloudflare limit |
| `GET /api/enquiries/{reference}/status` | Return email job states for a reference | Public; returns no submitted contact details |

The enquiry POST uses a Cloudflare Worker native approximate limit of 10 requests per 60 seconds per source IP. The address is passed to the rate-limit binding only and is not saved or logged. Cloudflare documents that counters are eventually consistent and per location, so this is abuse friction rather than a strict global quota; shared networks may share a bucket. The current API is not version-prefixed. Before adding multiple external clients, introduce an explicit `/api/v1` contract with compatibility/migration planning rather than silently changing the current route.

## Growth without coupling clients to providers

Keep `POST /api/enquiries` stable as the intake boundary. Persist a normalized enquiry plus an outbox/event. Dispatch channel jobs through backend-owned interfaces:

```text
NotificationChannel.send(message, recipient, idempotencyKey)
  ResendEmailChannel        implemented; disabled until configured
  OfficialWhatsAppChannel   future adapter; requires WhatsApp consent and approved templates
  CompliantPhoneChannel     future adapter; requires explicit call consent and opt-out checks
```

Each future adapter should receive a narrow message DTO and consent decision, never have secrets or provider SDK code in the frontend, and report `not_configured`, `pending`, `accepted`, `failed`, or `opted_out`. WhatsApp/phone send jobs must only be created after the matching explicit consent is recorded. No WhatsApp or telephony provider is called today.

Future API areas can live beside enquiry routes while remaining client-independent: authentication, student profiles, course catalogue, enrolments, payments, learning progress. Add them only when validated needs justify the data, security, and operating costs. Keep payment-card data with a payment provider; KACEA should store provider references and payment state, not card numbers.

## Deployment shape

- Frontend: static assets (currently GitHub Pages workflow is present; no publishing in this task).
- API/async work: Cloudflare Worker and scheduled trigger.
- Relational store/outbox: Cloudflare D1.
- Email: Resend Free plan when fully configured.
- Production boundary: HTTPS, exact CORS origin allow-list, server-side secrets, rate limiting, backup/recovery plan, privacy/retention process, and monitoring before collecting real student information.

Authentication/admin console, automated data deletion, production alerting, restore drills, and production secret configuration are not implemented. They are launch gates or later roadmap items, not current features.
