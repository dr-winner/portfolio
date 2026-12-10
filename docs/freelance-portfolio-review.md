# Freelance portfolio review

This round positions the portfolio for web and API security reviews, plus Next.js and Supabase development and debugging. It keeps the existing editorial style, interactive demo and Academy access controls.

## Deliverable policy

The healthcare assessment was an **authorised NetworkWalks training lab**, not a client or real hospital. The public sample is a concise PDF summary of the 16-page training report. It credits scores as reported, omits reproduction details and sample records, and distinguishes proposed remediation from shipped or retested fixes. The linked folder contains defensive examples, not code deployed to a real system.

CareerOS is labelled as an independent product. The live demo and source support the Clerk, Prisma, Neon Postgres and payment-status verification descriptions. No live payment or payout was initiated during verification. JusWellness is omitted because its advertised demo returned 404.

## Canonical host and HSTS

- Direct HTTP on both hostnames is upgraded by Vercel with its permanent **308**, before Next.js receives the request. [Vercel's HTTP behavior](https://vercel.com/docs/cdn-security/encryption) is enforced at that edge. This PR does not insert another edge provider merely to change the HTTP status code.
- For a request reaching the application on the **www** host, the canonical redirect changes from 308 to **301**, preserving the path and query. Production will not show this application-level change until deployment.
- The current HSTS policy remains `max-age=63072000; includeSubDomains; preload`. The header does not enrol the domain. The [preload checker](https://hstspreload.org/?domain=duvorrichardwinner.me) reported no eligibility errors or warnings and status unknown on 2026-12-10. Before an owner submits the domain, verify every active subdomain works over HTTPS, including ones not hosted by this project, then use [HSTS Preload List Submission](https://hstspreload.org/). No submission or DNS change was made.

## External repository follow-ups

The GitHub connection can read, but could not create branches on either external repository.

- **`healthcare-pentest-case-study`:** Put this at the very top of the README and correct contradictory descriptions that call it a commercial assessment: “**Authorised NetworkWalks training lab.** Mediroza General Hospital is the simulated organisation in this case study. This was not a commercial engagement or an assessment of a real hospital.” Keep public-facing summaries focused on scope, findings and fixes.
- **`JusWellness`:** Replace the starter README with a project introduction, setup using Node.js 20.9+, `npm ci`, a development-only Supabase project and the instructions in `DATABASE_SETUP.md`, then `npm run dev`. Document the catalog, cart, wholesale inquiries, reviews and admin operations; document server-only setup for optional Paystack and Cloudinary integrations without example secrets. Do not list a public demo until verified. Remove the stale 404 URL from the repository's About settings separately.

## Verification receipt

- Lint, TypeScript and Next.js production build passed. The local suite recorded 35 passes and one PostgreSQL-dependent test skipped; GitHub CI supplies its own disposable PostgreSQL. Dependency audit reported zero known vulnerabilities at review time.
- 24 page entry points reached HTTP 200; the expected guest redirects for protected Academy pages and the retired mentorship route were separately accounted for. Member studio and Clinic returned 200 with a disposable local membership session. Academy footer-only discovery and private bundle checks passed.
- 67 local links and fragments passed. Of 19 public URLs, 17 returned HTTP 200 directly; LinkedIn and AWS declined automated HTTP requests but their destination pages were independently corroborated by the respective publishers' search listings. The existing X shortcut was removed from Contact because it could not be verified and was not part of the project path. No newly added public link returned an error.
- Security headers were identical against the previous production build on six representative paths after replacing only each fresh CSP nonce. The document checker additionally validated individual Next.js script nonces and strict directives on 20 routes. The candidate returned `301` for the www host test and kept the path and query.
- Reviewed the homepage before and after at 375 px and 1280 px and checked the Contact, CareerOS and sample pages for horizontal overflow at both widths. Both hero CTAs reached their intended sections. Meta, OG, and X/Twitter descriptions were checked in the returned HTML head; the generated share image is 1200 × 630.
