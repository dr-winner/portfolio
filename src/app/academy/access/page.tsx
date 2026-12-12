import { Contours } from "@/components/site/Contours";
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
  openGraph: { title: "Academy access", url: "/academy/access" },
  twitter: { title: "Academy access", card: "summary_large_image" },
  alternates: { canonical: "/academy/access" },
  robots: { index: false, follow: false },
};

export default async function AcademyAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string; request?: string; mode?: string }>;
}) {
  const params = await searchParams;
  const destination = academyDestination(params.next);
  const signedIn = await hasAcademySession();
  const emailLinks = Boolean(academyEmailSettings());
  const enabled = !emailLinks && academyMemberAccessReady();
  const databaseReady = academyWaitlistReady();
  const intent = emailLinks && params.mode === "sign-in" ? "sign-in" : "apply";
  const applyUrl = `/academy/access?next=${destination}`;
  const signInUrl = `${applyUrl}&mode=sign-in`;
  const received =
    databaseReady &&
    params.request === "received" &&
    (await cookies()).get("academy_request_received")?.value === intent;
  const error =
    params.error === "invalid"
      ? "That code didn’t work. Check that you copied the whole code."
      : params.error === "unavailable"
        ? "Sign-in isn’t open yet."
        : null;

  return (
    <div className="academy-welcome">
      <main className="portfolio-surface" id="main" tabIndex={-1}>
        <Contours />
        <div className="editorial-container aw-access-page">
          <Link className="aw-text-link" href="/academy">
            ← Academy
          </Link>
          <section className="aw-access" aria-labelledby="access-title" tabIndex={-1}>
            <h1 id="access-title">
              {signedIn ? "Welcome back" : intent === "sign-in" ? "Sign in to the Academy" : "Academy access"}
            </h1>
            {signedIn ? (
              <div className="aw-member-actions">
                <a className="aw-button" href={academyMemberPath(destination)}>
                  Continue learning
                </a>
                <AcademySignOut />
              </div>
            ) : (
              <>
                {received ? (
                  <div className="aw-access-confirmation" role="status">
                    {intent === "sign-in" ? (
                      <>
                        <strong>Check your email if you’ve been approved.</strong>
                        <p>
                          Only approved members can receive a sign-in link. If you haven’t applied yet, request access
                          first.
                        </p>
                        <Link className="aw-text-link" href={signInUrl}>
                          Try a different email
                        </Link>
                      </>
                    ) : (
                      <>
                        <strong>Access request received.</strong>
                        <p>
                          No sign-in link is sent from this form. If this is your first request, you’re on the waitlist.{" "}
                          {emailLinks
                            ? "You’ll receive a link only after Richard approves you."
                            : "Richard reviews new requests and sends an invite code after approval."}
                        </p>
                        <Link className="aw-text-link" href={applyUrl}>
                          Use a different email
                        </Link>
                      </>
                    )}
                  </div>
                ) : databaseReady ? (
                  <form className="aw-form" method="post" action="/academy/request-access">
                    <input type="hidden" name="next" value={destination} />
                    <input type="hidden" name="intent" value={intent} />
                    <label htmlFor="academy-email">Email address</label>
                    <input
                      id="academy-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      maxLength={254}
                      aria-describedby="academy-email-help"
                    />
                    <p id="academy-email-help">
                      {intent === "sign-in"
                        ? "Enter the email address Richard already approved."
                        : "Submit your email for review. New applicants can’t sign in until Richard approves them."}
                    </p>
                    <div hidden>
                      <input name="website" tabIndex={-1} autoComplete="off" />
                    </div>
                    {params.request === "invalid" && <p role="alert">Enter a valid email address.</p>}
                    {params.request === "unavailable" && (
                      <p role="alert">We couldn’t process your request. Try again later.</p>
                    )}
                    <button className="aw-button" type="submit">
                      {intent === "sign-in" ? "Email me a sign-in link" : "Request access"}
                    </button>
                  </form>
                ) : (
                  <p role="status">Enrollment isn’t open yet.</p>
                )}
                {emailLinks && databaseReady && (
                  <p className="aw-access-mode">
                    <Link className="aw-text-link" href={intent === "sign-in" ? applyUrl : signInUrl}>
                      {intent === "sign-in" ? "New here? Request access" : "Already approved? Sign in"}
                    </Link>
                  </p>
                )}
                {enabled && (
                  <details className="aw-code" open={error ? true : undefined}>
                    <summary>Already have an invite code?</summary>
                    <form className="aw-form" method="post" action="/academy/sign-in">
                      <input type="hidden" name="next" value={destination} />
                      <label htmlFor="academy-code">Invite code</label>
                      <input
                        id="academy-code"
                        type="password"
                        name="code"
                        autoComplete="current-password"
                        autoCapitalize="none"
                        spellCheck={false}
                        required
                        maxLength={80}
                      />
                      {error && <p role="alert">{error}</p>}
                      <button className="aw-button" type="submit">
                        Sign in
                      </button>
                    </form>
                  </details>
                )}
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
