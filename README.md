# KACEA — Kolkata AI & Cloud Engineering Academy

A standalone, responsive academy website for AI, cloud, DevOps and SRE training in Kolkata. Built with React, TypeScript and Vite for static GitHub Pages hosting.

## Run locally

```sh
npm install
npm run dev
```

## Build and lint

```sh
npm run lint
npm run build
```

## Update academy details

Edit [`src/config.ts`](src/config.ts). This is the central source for academy identity, location, contact details, trainer profile, demo availability and program information.

- Set `contacts.whatsapp` to the confirmed WhatsApp number in international digits only (no `+` or spaces). Until then, forms clearly say that the WhatsApp destination is not configured. They do not send data to a server.
- Add the confirmed phone, email and classroom address before publishing contact routes or map links.
- Replace trainer fields only with verified information and a supplied photograph.
- Update proposed demo timing, address, delivery mode and availability after they are confirmed.
- Course duration, fees and certifications are intentionally not invented.
- Student enquiry forms validate in the browser and open a prefilled WhatsApp draft after a number is configured. Nothing is stored by this static site. A future backend could use a serverless function (for example, Cloudflare Workers or a GitHub-backed form provider) after selecting a privacy and retention policy.

## GitHub Pages

The workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds on pushes to `main`, sets the repository base path, preserves direct course routes, and deploys to Pages. Enable **Settings → Pages → Build and deployment → GitHub Actions** in the repository.

For local repository-path preview:

```sh
VITE_BASE_PATH=/kolkata-ai-cloud-engineering-academy/ npm run build
```

The custom domain `kacea.in` is a future proposal only. Configure DNS, Pages custom-domain settings, canonical metadata and the `robots.txt` sitemap URL after ownership and hosting are confirmed. No analytics, advertising pixels, paid integrations or credentials are included.

Optional Google Analytics, Google Ads conversion and Meta Pixel ID slots are reserved in `academy.tracking` in [`src/config.ts`](src/config.ts). They are intentionally empty, and no tracking scripts load. Obtain approval and configure an appropriate privacy notice before implementing or activating any tracker.

## Structure

```text
src/
  config.ts       Academy configuration, courses, methodology, projects and FAQ
  main.tsx        Shared layout, route views, forms and interactions
  styles.css      Responsive dark navy design system
public/
  favicon.svg     KACEA mark
  og-cover.svg    Social sharing artwork
  robots.txt
  sitemap.xml
.github/workflows/deploy.yml
```

## Future roadmap

Student dashboard, LMS, payments, login, progress, attendance, batch scheduling, learning materials and certificates are outside version one.
