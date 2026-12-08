# Academy access and waitlist

## Email-link mode (current production flow)

- **Request access** adds a pending request if the address is new. It never sends email, including on repeat applications.
- Only the owner can approve requests. Approval emails a private one-use link. Pending and revoked requests cannot receive sign-in links or open protected lessons.
- **Already approved? Sign in** is the separate returning-member form. It never adds someone to the waitlist. It sends a link only if the database already records approval. The public confirmation does not reveal whether an address has access.

## Code-mode fallback

- `/academy` explains the program. When enrollment is open, Get started leads to `/academy/access`, where visitors enter only an email address. The page
  confirms the waitlist after the database accepts the request. Duplicate emails
  receive the same confirmation and do not create a second row.
- `/academy/admin` is the owner-only approval queue (latest 200 requests). Approve a request to create
  a code for that person and send it to their email yourself. The site never
  sends email automatically. A newly issued code is displayed once; only its
  hash is stored. To replace a code, approve/rotate it again. To disable access,
  revoke the person in the queue.
- Students who receive a code pick **Already have an invite code?** and sign in.
  The Studio and Clinic remain private. Sessions expire after eight hours, and
  revoking or rotating a database invite ends that member’s access immediately
  on their next protected request.

## Production setup

1. Create a dedicated PostgreSQL database (or use an existing one). Run the
   `migrations/001_academy_waitlist.sql` as the database owner. Use a pooled
   connection URL for the deployed application. Give that application user
   only the access it needs to insert, select and update Academy request rows.
2. In the Vercel project for the production domain, add these sensitive
   Production environment variables:
   - `ACADEMY_DATABASE_URL`: the PostgreSQL connection URL.
   - `ACADEMY_SESSION_SECRET`: keep the existing value, or generate a fresh one
     locally with `openssl rand -hex 32`.
   - `ACADEMY_ADMIN_CODE_DIGEST`: run
     `node scripts/create-academy-invite.mjs owner-admin`, then save only the
     64-character digest after the colon. Keep the raw owner code private and
     use it to sign in at `/academy/admin`.
3. Redeploy, open the admin page and verify it connects before distributing
   the Academy link. Without the database settings, the landing page links to the program details instead of an unavailable form. A connection or write failure never shows waitlist
   success.
4. Share student codes only with their intended recipients. Never put the
   database URL, secret, owner code, or student codes in the repository, in
   ordinary URLs, or in logs.

In code mode only, `ACADEMY_APPROVED_INVITES` can enable configured legacy codes. Email-link mode requires a member session backed by an approved database row. For per-student revocation in
the admin queue, use the database-backed approval flow for all new students.

Previously public copies, older deployments, and public Git history aren't
made private by this access system.

### Existing portfolio Neon schema

For the original portfolio deployment with a Neon `DATABASE_URL` scoped to
`schema=portfolio`, the owner can opt in with
`ACADEMY_USE_PORTFOLIO_DATABASE=1` in Production instead of supplying a new URL.
For the first production deployment only, set
`ACADEMY_BOOTSTRAP_PORTFOLIO_DATABASE=1`. That build adds and verifies only
`portfolio.academy_waitlist_requests`, stopping before publishing if preparation
fails. Disable the bootstrap flag after activation. A dedicated
`ACADEMY_DATABASE_URL` still takes precedence over reuse.

## Switch to email links

The public email entry and admin approval remain in place. Before switching:
1. Install Resend for the production project (or connect an existing Resend account). Verify a dedicated sending subdomain, for example `academy.duvorrichardwinner.me`, and leave email click tracking off so links are not rewritten.
2. Apply `migrations/002_academy_email_links.sql` to the same Academy schema as migration 001. On the existing opt-in Vercel Neon portfolio project, set `ACADEMY_BOOTSTRAP_PORTFOLIO_DATABASE=1` for the migration deployment, verify build success, then reset it to `0`.
3. Set these **Production** environment variables: `RESEND_API_KEY` (provided by the Vercel Marketplace integration) or `ACADEMY_RESEND_API_KEY` (a dedicated sensitive, sending-only key), `ACADEMY_EMAIL_FROM` (a verified mailbox, no display name), and `ACADEMY_EMAIL_LINKS=1`. Deploy after setting them. If any variable is absent, the current code flow remains active; the owner admin code is unchanged.
4. Verify with an inbox controlled by the owner: request access, approve, follow the email, reload the Studio, sign out, request a fresh link, sign in, and revoke the test account. Do not send to real applicants during a smoke test.

Email links are single-use. Approval links expire after 48 hours, requested links after 15 minutes; a signed-in browser is remembered for up to 30 days. Revocation is checked against the Academy database on every protected server request. Configure mail volume limits and route abuse protection before broad rollout.
