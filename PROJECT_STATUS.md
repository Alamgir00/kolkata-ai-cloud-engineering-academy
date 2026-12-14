# KACEA Project Status

## Current status

Career timeline correction, founder profile link update, final website review and approved source publishing are complete. Local preview: **http://127.0.0.1:5173/**. The Cloudflare Worker API is stopped. The reviewed website source is pushed to `origin/main` at commit `ee6812d408926f08fd3d4c27114cf91912c9fa67`. GitHub Pages is disabled; no production deployment, real email, paid plan, automatic billing, purchase or domain setup occurred.

## Career timeline correction

- Removed the incorrect career-start entry from the profile and related current project status text.
- **Tata Consultancy Services (TCS):** August 2018 — Started my professional journey at TCS. (The supplied exact joining date is 6 August 2018; display uses the requested month and year.)
- **Capgemini:** Previous professional experience after TCS. No joining/leaving dates are shown.
- **Accenture:** Current employer; currently working in Kolkata, India. No joining date is shown.
- The **8+ years overall IT** and **8+ years DevOps and Cloud** statements are unchanged; no new duration was calculated.
- Timeline values are kept together in `academy.trainer.careerTimeline` and rendered from that configuration.

## Founder public profile links

- Added the owner-provided LinkedIn (`https://www.linkedin.com/in/sk-a-ali`), GitHub (`https://github.com/Alamgir00`) and YouTube (`https://www.youtube.com/@KubeMindAI`) URLs to the founder profile configuration.
- Founder profile displays icon links with accessible names. LinkedIn is first and remains the professional profile link.
- Added responsive **View Technical Portfolio** (GitHub) and **Watch Free Tutorials** (KubeMindAI YouTube) cards. No profile content was scraped and no achievements or projects were added.
- Contact remains through the existing enquiry form. No personal phone, personal email or birthday is displayed. No employer logos or endorsements were added.
- These are founder profile links; academy-wide footer social links remain unset and continue to show their placeholder.

## Final website review findings

- **Brand/homepage:** KACEA name, tagline, location and industry-oriented positioning are consistent. Existing design/branding retained.
- **Founder profile:** Name, designation, headline, experience statements, technical expertise and employer facts reflect the supplied details. Verified public profile links and resource cards are present. No job title, employment date or experience duration was invented.
- **Qualifications:** Advanced AI Engineering Certificate Program and SRE & DevOps Master Program are marked completed; CKA and AWS are labeled as completed certifications; MS programme is marked currently pursuing. Exact AWS certification and MS programme/degree titles remain editable until confirmed. No certificate ID or institution logo is shown. Institution/employer mentions describe individual credentials/experience and explicitly disclaim KACEA endorsement/partnership.
- **Programs/projects:** All five curricula and six individual Industry Project tracks render. Course-to-project mappings are present. Each project is clearly a training brief; synthetic/simulated environments are the default. No client deployment, testimonial or placement guarantee is claimed. FAQ explicitly says no employment outcome is guaranteed.
- **Navigation/footer:** Header links, course cards, project links, founder anchor and footer links were reviewed. Footer includes all five program links; academy-wide social profiles remain unconfigured, so its placeholder remains.
- **Contact/demo:** Enquiry forms are present on course, contact and demo routes. Unknown phone, WhatsApp, academy email, address, fees and demo logistics remain unconfigured/marked pending.
- **SEO:** Page titles/descriptions change on course and project routes. Canonical link generation supports a configured verified domain; none is emitted while domain is blank. Sitemap absolute URLs remain blank until the public domain is confirmed.
- **Responsive checks:** Homepage, five course routes, six project routes, contact and demo (14 total) rendered at desktop 1440px and mobile 390px. All showed expected page headings and no horizontal overflow.

## Backend and email readiness

- Enquiry frontend posts to `POST /api/enquiries`; Worker validates fields/consent, enforces an approximate rate limit (10 requests/minute per IP), stores into the configured D1 binding, creates a unique reference, deduplicates by submission key and returns email status.
- D1 migration creates enquiry and email-job storage. Local D1 can be created/applied with `npx wrangler d1 migrations apply kacea-enquiries --local`; remote D1 is not set up and `database_id` remains a placeholder.
- Resend adapter/templates/retry logic and optional administrator notification exist. Provider calls are skipped without backend secret and sender. No Resend key/sender domain/admin email is configured; no live email was sent. Email tests use a mocked provider.
- Current local API is stopped. To exercise the form, run `npx wrangler d1 migrations apply kacea-enquiries --local` if the local schema is not already applied; then run `npm run dev:api` in terminal 1 and `npm run dev` in terminal 2. Local form/API is not available while Wrangler is stopped.
- Privacy consent covers storage/use to respond to an enquiry. WhatsApp automation and calls are disabled; no automated phone calling exists. IP is passed to the native rate-limit binding transiently and is not saved/logged by the application.

## Final technical validation

- `npm run lint` — passed.
- `npm run build` — passed.
- `npm run test:api` — 9 passed, 0 failed. Coverage includes validation, local database writes/deduplication, templates, missing provider, mocked success/failure, idempotency, and throttling. Node emitted an experimental `node:sqlite` warning; tests passed.
- `git diff --check` — passed.
- Founder link browser check — LinkedIn, GitHub and YouTube labels, supplied destinations, accessible names, and both resource-card links were present. At 390px, founder section had no horizontal overflow.
- Final browser review (15 December 2026): homepage, five course routes, six project routes, contact and demo routes all loaded with the expected page headings at both 1440px and 390px (14 routes × 2 widths). No horizontal overflow was measured. Desktop navigation links are visible; the mobile menu opened and exposed its links.
- Enquiry form review: name, phone, email and consent are required; phone format is constrained to 10–15 digits with an optional leading `+`. The form states storage/email behavior truthfully. No live enquiry was submitted. Backend behavior was verified by mocked API tests; the local Worker is stopped.
- SEO titles were present on the homepage and course/project/demo routes. Contact uses the site title. No social profile URLs are configured; footer shows the pending social placeholder. Course and project links point to the reviewed routes.
- Preview URL was usable in the in-app browser throughout route checks. A CLI `curl` from the execution shell could not connect to its `127.0.0.1:5173` loopback, so the browser is the verified preview surface for this session.
- No live provider API, production database or external service was used. A synthetic record from earlier local checks remains under ignored `.wrangler/` state.

## Final Founder Profile and public website review

- Review date: 15 December 2026. All 14 routes (home, five courses, six projects, contact and demo) loaded at desktop 1440px and mobile 390px. Each route rendered one H1, a page title and description, and no horizontal overflow.
- Internal links mapped to existing routes. Homepage section anchors and all five course `#enquiry` destinations resolve to their sections/forms. Navigation, course/project links, and enquiry forms remain present.
- Accessibility spot checks found no unnamed links or buttons and no images missing `alt` text. Founder social SVGs are hidden from assistive technology while each link has a descriptive accessible name. The enquiry form retains its labeled required fields and consent control. This was a structural spot check, not a full WCAG audit.
- LinkedIn, GitHub and YouTube hrefs match the supplied URLs. GitHub resolved to the Alamgir00 profile and YouTube resolved to the KubeMindAI channel title. LinkedIn redirected to LinkedIn's signup/authentication wall while logged out, so the profile itself could not be verified in this session; no login was attempted.
- Founder profile contains no `tel:`/`mailto:` links or images, exposes no supplied personal phone, email or birthday, and explicitly disclaims employer endorsement. No employer logos are displayed. Existing course, project, contact and demo pages remain intact.
- SEO titles and descriptions were present across the reviewed routes. A canonical URL remains intentionally unset until a verified domain is configured.
- `npm run lint`, `npm run build`, all 9 existing API tests and `git diff --check` passed during this review. No code defect was found that required a fix.

## GitHub repository and pre-publish security review

- Created and verified the **public** repository: https://github.com/Alamgir00/kolkata-ai-cloud-engineering-academy.
- `gh auth status` verified the GitHub CLI account as `Alamgir00` once network access was available. The sandboxed check could not resolve GitHub's API; no credential value was exposed in this report.
- The exact repository did not exist before creation. The reviewed source commit `ee6812d408926f08fd3d4c27114cf91912c9fa67` is now on `main`; GitHub's commit SHA matched the local SHA. The local `origin` URL points to this exact repository. `has_pages` is false. No deployment occurred.
- Audited 34 unignored working-tree file candidates and the existing commit's 20 blobs. Known token/private-key/provider-key patterns and credential assignments were not found. `gitleaks`/`trufflehog` are not installed, so this was a targeted pattern scan, not an exhaustive guarantee. No `.env` or `.dev.vars` secret file is in the publish candidate list; only `.env.example` and `.dev.vars.example` are candidates, with configuration placeholders. `.gitignore` excludes `.env*` except `.env.example`, `.dev.vars*` except `.dev.vars.example`, `.wrangler`, `node_modules`, and `dist`.
- Public profile name, career summary and user-supplied professional URLs remain in the website as intended. No personal phone, personal email, birthday, private document, or employer logo is configured for publication.
- **Deployment safety:** Removed `.github/workflows/deploy.yml` in the published commit. GitHub Pages remains disabled and no workflow deployment ran. Production deployment is still unapproved.

### Working-tree files reviewed as possible future publish candidates

This is the pre-publish review scope (34 paths). The listed deployment workflow was deleted rather than uploaded; the other reviewed source/configuration/documentation files are in the approved source commit:

```text
.dev.vars.example
.env.example
.github/workflows/deploy.yml
.gitignore
ARCHITECTURE.md
ENVIRONMENT_SETUP.md
FUTURE_ROADMAP.md
PRIVACY_AND_DATA_HANDLING.md
PROJECT_STATUS.md
README.md
backend/migrations/0001_create_enquiries.sql
backend/src/d1-store.js
backend/src/email-template.js
backend/src/resend.js
backend/src/validation.js
backend/src/worker.js
backend/src/workflow.js
backend/test/workflow.test.js
index.html
package-lock.json
package.json
public/favicon.svg
public/og-cover.svg
public/robots.txt
public/sitemap.xml
src/config.ts
src/main.tsx
src/styles.css
src/vite-env.d.ts
tsconfig.app.json
tsconfig.json
tsconfig.node.json
vite.config.ts
wrangler.jsonc
```

## Approved source publication preparation

- Owner approved publishing the reviewed KACEA source to `Alamgir00/kolkata-ai-cloud-engineering-academy`; no other repository is in scope.
- Removed `.github/workflows/deploy.yml` so a push cannot activate the previous automatic GitHub Pages deployment workflow. GitHub Pages remains disabled.
- Extended `.gitignore` for local `.db`, `.sqlite`, `.sqlite3`, and journal/WAL/SHM files. Existing rules continue to exclude real `.env`/`.dev.vars`, `.wrangler`, `node_modules`, and `dist`; the environment example files contain blank/template values only.
- Re-ran lint, production build, and the existing API test suite: all passed; 9 API tests passed. `git diff --check` passed.
- Final working-tree secret scan found no known secret patterns or personal contact details. Test fixtures use reserved `.test` email domains; no personal email is present.
- Source commit `ee6812d408926f08fd3d4c27114cf91912c9fa67` was pushed to `origin/main` and verified through GitHub's API. The remote reports public visibility and `has_pages=false`. No production deployment, paid service, domain purchase, or email activation is approved or performed.

## Remaining information from the owner

- Exact official AWS certification title.
- Exact ongoing MS programme/degree title.
- Professional trainer photograph, if wanted.
- Academy phone number, WhatsApp number, official public/business email, and classroom address if applicable.
- Social media links, if they should appear.
- Confirmed course fees and durations, plus batch and demo schedules.
- Verified public domain.

Do not send passwords, OTPs, API keys, or private documents in chat. The Resend API key must be entered directly as a backend secret if/when email activation is approved.

## Future LMS and mobile app readiness

The Worker API is independent of the React website, and the enquiry contract can be reused by future clients. Authentication, student profile, enrolment, batch, payment, course progress, assessment, certificate, and admin APIs do not exist yet. Keep them as roadmap phases and define versioned API contracts before external clients depend on them. No LMS or mobile app is being built now. See [ARCHITECTURE.md](ARCHITECTURE.md) and [FUTURE_ROADMAP.md](FUTURE_ROADMAP.md).

## Deployment readiness and blockers

**Not ready for public production deployment.** Required before a production launch:

1. Select/verify the public domain and hosting; set production API URL, HTTPS, CORS origins and sitemap/canonical URLs.
2. Create/configure a real D1 database and apply migrations after approval.
3. Verify a sender domain with Resend; configure `EMAIL_FROM`; enter `RESEND_API_KEY` as a backend secret. Optionally set the administrator email. Keep Resend Free and pay-as-you-go/automatic billing disabled.
4. Review the approximate rate limit against expected traffic.
5. Finalize privacy notice, retention/deletion plan, admin access, backups/restore and production monitoring.
6. Confirm the public business/contact information and any title-to-verify qualifications before representing them as final.

The approved GitHub source publication is complete. No production deployment, paid activation, purchase, domain setup, or real email sending has been performed. Wait for separate owner approval before any production deployment or paid service activation.
