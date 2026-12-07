import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { AcademySignOut } from "@/components/academy/AcademySignOut";
import { academyDestination, academyMemberPath } from "@/lib/academy-access";
import { academyEmailSettings } from "@/lib/academy-email";
import { academyWaitlistReady } from "@/lib/academy-enrollment";
import { academyMemberAccessReady, hasAcademySession } from "@/lib/academy-member";
import "../academy-welcome.css";

export const metadata: Metadata = {
  title: "Academy access",
  alternates: { canonical: "/academy/access" },
  robots: { index: false, follow: false },
};

export default async function AcademyAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string; request?: string }>;
}) {
  const params = await searchParams;
  const destination = academyDestination(params.next);
  const signedIn = await hasAcademySession();
  const emailLinks = Boolean(academyEmailSettings());
  const enabled = !emailLinks && academyMemberAccessReady();
  const databaseReady = academyWaitlistReady();
  const received = databaseReady && params.request === "received" &&
    (await cookies()).get("academy_request_received")?.value === "1";
  const error = params.error === "invalid"
    ? "That code didn’t work. Check that you copied the whole code."
    : params.error === "unavailable" ? "Sign-in isn’t open yet." : null;

  return (
    <div className="academy-welcome">
      <a className="skip-link aw-skip" href="#main">Skip to content</a>
      <header className="aw-header">
        <div className="aw-wrap">
          <Link href="/academy" className="aw-brand"><span aria-hidden="true">RW</span> drWinner Academy</Link>
          <Link className="aw-text-link" href="/academy">Back to Academy <span aria-hidden="true">↗</span></Link>
        </div>
      </header>
      <main className="aw-wrap aw-access-page" id="main" tabIndex={-1}>
        <section className="aw-access" aria-labelledby="access-title" tabIndex={-1}>
          <h2 id="access-title">{signedIn ? "Welcome back" : "Academy access"}</h2>
          {signedIn ? (
            <div className="aw-member-actions">
              <a className="aw-button" href={academyMemberPath(destination)}>Continue learning</a>
              <AcademySignOut />
            </div>
          ) : (
            <>
              {received ? (
                <div className="aw-access-confirmation" role="status">
                  {emailLinks ? (
                    <>
                      <strong>Check your email.</strong>
                      <p>If you already have access, look for a sign-in link. Otherwise, you’re on the waitlist and we’ll email you when you’re approved.</p>
                      <Link className="aw-text-link" href={`/academy/access?next=${destination}`}>Use a different email</Link>
                    </>
                  ) : (
                    <>
                      <strong>You’re on the waitlist.</strong>
                      <p>Richard reviews new requests. If you’re approved, he’ll send you an invite code.</p>
                    </>
                  )}
                </div>
              ) : databaseReady ? (
                <form className="aw-form" method="post" action="/academy/request-access">
                  <input type="hidden" name="next" value={destination} />
                  <label htmlFor="academy-email">Email address</label>
                  <input id="academy-email" type="email" name="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={254} aria-describedby="academy-email-help" />
                  <p id="academy-email-help">{emailLinks ? "Enter your email to sign in or request access." : "We’ll use your email to review your access request."}</p>
                  <div hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>
                  {params.request === "invalid" && <p role="alert">Enter a valid email address.</p>}
                  {params.request === "unavailable" && <p role="alert">We couldn’t save your request. Try again later.</p>}
                  <button className="aw-button" type="submit">Continue</button>
                </form>
              ) : (
                <p role="status">Enrollment isn’t open yet.</p>
              )}
              {enabled && (
                <details className="aw-code" open={error ? true : undefined}>
                  <summary>Already have an invite code?</summary>
                  <form className="aw-form" method="post" action="/academy/sign-in">
                    <input type="hidden" name="next" value={destination} />
                    <label htmlFor="academy-code">Invite code</label>
                    <input id="academy-code" type="password" name="code" autoComplete="current-password" autoCapitalize="none" spellCheck={false} required maxLength={80} />
                    {error && <p role="alert">{error}</p>}
                    <button className="aw-button" type="submit">Sign in</button>
                  </form>
                </details>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
