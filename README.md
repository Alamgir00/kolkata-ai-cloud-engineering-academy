# KACEA Academy

KACEA is a responsive React/TypeScript website with a backend enquiry API. The current approach keeps launch costs low while separating the frontend from the API so a future Android/iOS app can reuse the backend.

## Project map

```text
src/                    Website frontend, routes, forms, styles, academy configuration
backend/src/            Cloudflare Worker API, validation, D1 store, Resend adapter, email templates
backend/migrations/     D1 database schema and migrations
backend/test/           API and provider tests using in-memory SQLite and mocks
public/                 Static assets, robots.txt and sitemap
*.jsonc / *.config.*    Tool and local/Worker configuration
*.example               Safe environment templates; no real secrets
README.md               Entry point and local commands
ARCHITECTURE.md         System and API design, present and planned
ENVIRONMENT_SETUP.md    Local setup and later activation checklist
PRIVACY_AND_DATA_HANDLING.md  Fields, consent, retention, deletion and security gaps
FUTURE_ROADMAP.md       Incremental growth toward a learning platform/mobile app
PROJECT_STATUS.md       Current implementation and verification status
```

Existing code remains in its current locations so current Vite, Worker, and migration paths continue working. `backend/migrations/` is the database section; frontend/backend/config/documentation/tests are mapped above.

## Run locally

Use Node.js 22 or a compatible current LTS version.

```sh
npm ci
npx wrangler d1 migrations apply kacea-enquiries --local
npm run dev:api
```

In another terminal:

```sh
npm run dev
```

Open the URL Vite prints (normally `http://localhost:5173`). Vite proxies `/api` to the local Worker at port 8787. No `.dev.vars` file is needed for mock/pending mode. Without Resend configuration, local submissions are stored in local D1 and show `not_configured`; no email is sent. Local D1 files are under ignored `.wrangler/`.

## Checks

```sh
npm run lint
npm run build
npm run test:api
```

API tests use an in-memory SQLite-compatible D1 test adapter and mocked email provider/fetch. They do not send real email. Read [PROJECT_STATUS.md](PROJECT_STATUS.md) for the latest observed results.

## Main documentation

- [Architecture and API](ARCHITECTURE.md)
- [Environment setup and configuration checklist](ENVIRONMENT_SETUP.md)
- [Privacy and data handling](PRIVACY_AND_DATA_HANDLING.md)
- [Future roadmap](FUTURE_ROADMAP.md)
- [Project status](PROJECT_STATUS.md)

## Cost and launch boundaries

The current design targets the free tiers of Cloudflare Workers/D1 and Resend. No account, paid plan, billing setting, production database, or production Worker is configured. Keep Resend on its Free plan; do not enable pay-as-you-go or automatic billing. Free quotas and provider terms may change. The site can be reviewed locally without supplying business secrets. No WhatsApp automation, phone calls, student accounts, payments, or mobile app are active.

GitHub Pages workflow configuration exists, but this task does not publish or deploy. The workflow's pre-existing triggers are documented in the project setup; do not push or manually run deployment until separately approved.

## Website content

- Five programs: Advanced AI Engineering, Agentic AI Engineering, Production AI Engineering, DevOps & SRE Engineering, and Cloud & Multi-Cloud Engineering. Existing course slugs are retained for direct-link compatibility.
- The founder/trainer profile and timeline use the details supplied by the trainer. AWS credential and ongoing MS programme titles remain explicitly marked for verification; no employer or school logos/endorsement claims are used.
- Six project studio briefs include a system flow, objectives, prerequisites, stack, implementation, repository structure, labs, test plan, failure simulation, troubleshooting/RCA, security, deployment, monitoring, optimization, runbooks, presentation and a 100% suggested rubric.
- Each track is labeled an industry-inspired training project. Synthetic datasets and simulated systems are the default. No real-client deployment is claimed.
- Suggested foundations-to-advanced learning path and course-to-capstone mapping are included. Student accounts, enrolment, LMS, payment, attendance, certificates and mobile apps remain future roadmap items.
