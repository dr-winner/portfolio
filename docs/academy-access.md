# Academy access

`/academy` is the public sign-in and invitation request page. `/academy/studio`
and `/academy/resilient-clinic` require a valid member session. Access
requests open an email draft; they do not register or approve anyone.

## Open the Academy for approved students

1. In the Vercel project that lists the portfolio's production domain, add a
   sensitive Production environment variable named `ACADEMY_SESSION_SECRET`.
   Generate its value locally with `openssl rand -hex 32`.
2. From the portfolio checkout run `node scripts/create-academy-invite.mjs
   student-01`. For yourself, use an identifier such as `owner`; identifiers
   are internal labels and must be unique. Use an individual code for each
   approved person. Do not use an email address as an identifier.
3. Add the printed **member:digest** line, not the raw invite code, to the
   sensitive Production variable `ACADEMY_APPROVED_INVITES`. Add subsequent
   lines separated by newlines or commas. Redeploy the Production environment
   so the running app sees the updated values.
4. Share the raw code only with its recipient, privately, together with the
   Academy link. Never commit codes or the session secret, include them in URLs,
   or paste them into an issue or deployment log.

Sessions expire after eight hours and members can sign out. Each invite code is
reusable by its recipient until revoked. Remove an entry (or replace it with a
new digest) and redeploy to revoke that invite and its existing sessions. Rotating
the session secret invalidates all existing sessions but leaves invite codes
valid. Missing or malformed settings deny access rather than granting it.

This protects the running site's member pages and delivery of lesson data.
It does not make previously public copies, earlier deployments, or public
repository history private.
