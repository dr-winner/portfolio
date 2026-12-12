# Richard Winner Duvor | Portfolio

Personal portfolio for **Richard Winner Duvor**, covering application security, AI and LLM security, AWS cloud security, and web/API pentesting.

Built as a lean static-first Next.js 15 (App Router) site with React 19, TypeScript, and Tailwind CSS. All public portfolio content lives in typed modules under `src/content/` and is reviewed through Git.

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

| command | what it does |
| --- | --- |
| `npm run dev` | Next.js dev server. |
| `npm run build` | Production build (`next build`). |
| `npm run start` | Production server after a build. |
| `npm run lint` | Runs `next lint`. |
| `npm test` | Runs portfolio and Academy regression tests. The database integration test requires a dedicated local test database. |
| `node scripts/check-portfolio.mjs` | Checks the running site’s headings, indexing, canonical URLs, and share images. Pass an origin to check a deployment. |
| `node scripts/check-academy-access.mjs http://127.0.0.1:3000` | Checks Academy entry, member redirects, and separation of private lesson content in the production build. |

## Content structure

Public content is versioned directly in [`src/content/`](./src/content):

- [`src/content/site.ts`](./src/content/site.ts) — site identity, contact links, feature flags, and the `/cv.pdf` download target.
- [`src/content/profile.ts`](./src/content/profile.ts) — headline, bio, education, and social links.
- [`src/content/work.ts`](./src/content/work.ts) — security case studies, training labs (explicitly badged and scoped), and archived builds.
- [`src/content/experience.ts`](./src/content/experience.ts) — work and internship timeline.
- [`src/content/certifications.ts`](./src/content/certifications.ts) — earned certifications and active training.
- [`src/content/skills.ts`](./src/content/skills.ts) — grouped AppSec, AI/LLM security, cloud detection, and tooling skills.
- [`src/content/writeups.ts`](./src/content/writeups.ts) — write-ups index. Drafts stay off the site. A published entry is listed at `/writing`.
- [`public/cv.pdf`](./public/cv.pdf) — downloadable CV served with `Content-Disposition: inline; filename="Richard-Winner-Duvor-AppSec-CV.pdf"`.

## Security posture

- Per-request CSP nonces and strict response headers in [`src/middleware.ts`](./src/middleware.ts) and [`next.config.mjs`](./next.config.mjs).
- The [Academy](./docs/academy-access.md) uses PostgreSQL for enrollment and approval. Its public entry is linked from the portfolio footer. Lessons and administration require separate signed sessions.
- Disclosure policy published at `/security` and `/.well-known/security.txt`.

## Deploy on Vercel

1. Import the repository in Vercel.
2. **Framework Preset**: Next.js. **Build Command**: `npm run build`.
3. Optionally set `NEXT_PUBLIC_SITE_URL` if deploying to a custom origin other than `https://duvorrichardwinner.me`.

Made by Richard Winner Duvor (`duvorrichardwinner@gmail.com`).
