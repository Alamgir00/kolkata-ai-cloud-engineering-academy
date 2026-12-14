# Environment Setup and Information Checklist

No real personal contact information, account, provider key, or production resource is currently required to develop or test locally. Do not paste passwords, one-time codes, API keys, or sensitive documents into Codex chat. Enter secrets directly into the relevant provider/secret manager when setup is approved.

## Local development

Requirements: Node.js 22 or compatible current LTS and npm.

```sh
npm ci
npx wrangler d1 migrations apply kacea-enquiries --local
npm run dev:api  # terminal 1, Worker at localhost:8787
npm run dev      # terminal 2, Vite at localhost:5173
```

`vite.config.ts` proxies `/api` to the local Worker. `.dev.vars.example` is a safe blank template. Copy it to `.dev.vars` only if needed; `.dev.vars` is ignored by Git. In local pending mode leave `RESEND_API_KEY` unset and `EMAIL_FROM` blank. No provider call can be made in this state. Do not place the Resend key in `.env`, `VITE_*`, website config, or chat.

Run `npm run lint`, `npm run build`, and `npm run test:api`. Tests use fake data and a mocked provider; they do not send an email.

## Environment values

| Name | Location | Secret? | Purpose / state |
| --- | --- | --- | --- |
| `VITE_BASE_PATH` | frontend build | No | Static-site base path; local default `/` |
| `VITE_ENQUIRY_API_URL` | frontend build | No | Public API endpoint ending with `/api/enquiries`; blank locally uses Vite proxy |
| `ALLOWED_ORIGINS` | Worker variables | No | Exact comma-separated browser origins; current config allows local Vite only |
| `EMAIL_FROM` | Worker variables | No | Verified sender address/domain; blank currently |
| `ADMIN_EMAIL` | Worker variables | Personal data, not secret | Optional administrator notification recipient; blank currently |
| `ENQUIRY_RATE_LIMITER` | Worker binding in `wrangler.jsonc` | No | Cloudflare native approximate limit: 10 requests per 60 seconds per connecting IP; no stored IP; configured locally/remotely via Wrangler |
| `RESEND_API_KEY` | Worker secret | **Yes** | Resend authorization token; absent currently |
| D1 `database_id` | `wrangler.jsonc` | No | Remote D1 database identifier; currently a deliberate all-zero placeholder |

## Configurable information checklist

Statuses describe when details are needed; leave values as placeholders until confirmed.

| Information | Placeholder location | Classification | Current state |
| --- | --- | --- | --- |
| Academy WhatsApp number | `src/config.ts` → `academy.contacts.whatsapp` | Required only for optional integrations (manual WhatsApp link); explicit consent and official API approval required for future automation | Blank; no automated WhatsApp |
| Official phone number | `src/config.ts` → `academy.contacts.phone` | Required before public launch only if the academy chooses to publish phone contact; required only for optional telephony integration otherwise | Blank; no calls |
| Academy public email | `src/config.ts` → `academy.contacts.email` | Required before public launch only if displayed as a contact channel; otherwise optional | Blank |
| Administrator email | Worker `ADMIN_EMAIL` | Required only for optional integrations (admin email notification) | Blank; admin notification disabled |
| Sender email and verified sender domain | Worker `EMAIL_FROM` and Resend domain settings | Required only for optional integrations (real email delivery) | Not supplied or verified |
| Resend API key | Worker secret `RESEND_API_KEY` | Required only for optional integrations (real email delivery); secret | Not configured; never share in chat |
| Physical address | `src/config.ts` location/address and demo details | Required before public launch if in-person training or a public venue/address is advertised; otherwise optional | Address awaiting confirmation |
| Social media links | `src/config.ts` → `academy.socialLinks` | Optional | Blank |
| Business registration details, if applicable | Future verified business/legal records | Required before public launch only if applicable or legally required; do not add unverified claims | Not supplied; no documents requested |
| Confirmed course fees, dates, schedules, credentials | `src/config.ts` | Required before public launch for any detail advertised as final; otherwise keep marked pending | Several details remain placeholders |
| Exact AWS certification title and MS programme/degree title | `src/config.ts` → `academy.trainer.qualifications` | Required before public launch only if those exact qualification claims are displayed; otherwise keep the current title-to-verify label | Supplied names are intentionally not expanded or guessed |
| Verified public domain | `public/sitemap.xml`, canonical configuration and production URLs | Required before public launch if sitemap/canonical indexing is desired | Not confirmed; sitemap absolute URLs remain blank |
| Website origin and API endpoint | `ALLOWED_ORIGINS`, `VITE_ENQUIRY_API_URL` | Required before public launch | No production origin/API configured |
| Cloudflare D1 database ID | `wrangler.jsonc` | Required before public launch of the API | Local-only database; placeholder remote ID |

“Required for development”: no personal/business information. Synthetic `.test` values are sufficient. “Required before public launch”: only facts the academy chooses to advertise, plus production hosting/security configuration. “Required only for optional integrations”: configuration specific to that channel. “Optional”: information not needed for the chosen launch scope.

## Later free-tier activation sequence (not performed)

1. Verify the Resend account stays on the Free tier; do not activate pay-as-you-go or automatic billing.
2. Verify a sender domain owned by the academy and set `EMAIL_FROM` to an address on it.
3. Add the API key as a Worker secret using `npx wrangler secret put RESEND_API_KEY`; do not expose it to Vite.
4. Set `ADMIN_EMAIL` only if admin notifications are wanted and the recipient is confirmed.
5. Create a free Cloudflare D1 database, set its actual ID in `wrangler.jsonc`, and apply migrations only after approval.
6. Set production `ALLOWED_ORIGINS` and public `VITE_ENQUIRY_API_URL` for the chosen site origin/Worker endpoint.
7. Before real submissions, validate the configured rate limit under the expected launch traffic and implement retention/deletion, backups/recovery, monitoring, privacy notice, HTTPS, and consent text.

No external account setup or production command has been run for this project.

## Cost limits to review at setup

Official pricing pages checked 15 December 2026:

- **Resend Free:** $0/month, 3,000 emails/month, 100/day, and 3 domains listed. The paid Pro tier is listed at $20/month; paid subscriptions can enable overage billing. Keep the account on Free and do not activate paid plans or pay-as-you-go. When Free quota is reached, stop and review rather than upgrading. [Resend pricing](https://resend.com/pricing)
- **Cloudflare Workers Free:** 100,000 Worker requests/day with a 10 ms CPU limit per invocation. Standard paid usage is billed; do not change to a paid usage plan. [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- **Cloudflare D1 on Workers Free:** 5 million rows read/day, 100,000 rows written/day, 5 GB total storage, and up to 10 databases are listed. At daily read/write limits queries fail until reset; if storage is full, cleanup is required before more data/schema writes. This is fail-closed rather than an automatic upgrade. [D1 pricing and limits](https://developers.cloudflare.com/d1/platform/pricing/)
- **Possible later costs:** a domain purchase/renewal if the academy does not already own one, paid provider tiers if explicitly selected, telephony/WhatsApp usage, paid admin/LMS hosting, and payment processing fees. None are needed or authorized for the current local work.

Free-tier terms and quotas can change; verify provider dashboards and current official terms before activating any production account. Do not attach or enable automatic billing without a separate explicit decision.
