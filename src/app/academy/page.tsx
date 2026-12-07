import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { AcademySignOut } from "@/components/academy/AcademySignOut";
import { academyDestination, academyMemberPath } from "@/lib/academy-access";
import { academyWaitlistReady } from "@/lib/academy-enrollment";
import { academyMemberAccessReady, hasAcademySession } from "@/lib/academy-member";
import { site } from "@/content/site";
import "./academy-welcome.css";

export const metadata: Metadata = {
  title: "Academy · Learn security step by step",
  description: "Learn how web apps, APIs, and AI tools stay secure through visual lessons and guided practice.",
};

const lessons = [
  { title: "Start with the basics", detail: "Follow a request from your browser and see where a system decides who gets access." },
  { title: "Protect web apps and APIs", detail: "Practice deciding what different users should be able to see and do." },
  { title: "Set boundaries for AI", detail: "Learn when an AI assistant should ask for approval before using a tool or opening a record." },
];

const inviteHref = `mailto:${site.email}?subject=${encodeURIComponent("Academy invitation request")}&body=${encodeURIComponent("Hi Richard,\r\n\r\nI’d like an invitation to the Academy.\r\n\r\nMy name:\r\nWhat I’d like to learn:\r\n\r\nThanks!")}`;

export default async function AcademyPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string; request?: string }>;
}) {
  const params = await searchParams;
  const destination = academyDestination(params.next);
  const signedIn = await hasAcademySession();
  const enabled = academyMemberAccessReady();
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
          <Link className="aw-text-link" href="/">Back to portfolio <span aria-hidden="true">↗</span></Link>
        </div>
      </header>
      <main className="aw-wrap" id="main" tabIndex={-1}>
        <section className="aw-intro" aria-labelledby="academy-title">
          <div className="aw-intro-copy">
            <p className="aw-note">Visual lessons · Learn at your own pace</p>
            <h1 id="academy-title">Learn security<br className="aw-break" /> step by step.</h1>
            <p className="aw-deck">Start with the basics, then practice making security decisions for web apps, APIs, and AI tools. See why each choice matters.</p>
            <a className="aw-button" href="#apply">Get started <span aria-hidden="true">↓</span></a>
          </div>
          <section className="aw-access" id="apply" aria-labelledby="access-title" tabIndex={-1}>
            <h2 id="access-title">{signedIn ? "Welcome back" : "Student sign-in"}</h2>
            {signedIn ? (
              <div className="aw-member-actions">
                <a className="aw-button" href={academyMemberPath(destination)}>Continue learning</a>
                <AcademySignOut />
              </div>
            ) : (
              <>
                {received ? (
                  <div className="aw-access-confirmation" role="status">
                    <strong>You’re on the waitlist.</strong>
                    <p>Richard reviews new requests. If you’re approved, he’ll send you an invite code.</p>
                  </div>
                ) : databaseReady ? (
                  <form className="aw-form" method="post" action="/academy/request-access">
                    <input type="hidden" name="next" value={destination} />
                    <label htmlFor="academy-email">Email address</label>
                    <input id="academy-email" type="email" name="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={254} aria-describedby="academy-email-help" />
                    <p id="academy-email-help">We’ll use your email to review your access request.</p>
                    <div hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>
                    {params.request === "invalid" && <p role="alert">Enter a valid email address.</p>}
                    {params.request === "unavailable" && <p role="alert">We couldn’t save your request. Try again later or <a href={inviteHref}>email Richard</a>.</p>}
                    <button className="aw-button" type="submit">Continue</button>
                  </form>
                ) : (
                  <p role="status">Online requests aren’t open yet. You can still <a className="aw-text-link" href={inviteHref}>email Richard to ask for an invite</a>.</p>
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
        </section>
        <section className="aw-practice" aria-labelledby="practice-title">
          <h2 id="practice-title">What you’ll practice</h2>
          <ol>
            {lessons.map(({ title, detail }, i) => (
              <li key={title}>
                <span className="aw-step" aria-hidden="true">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <footer className="aw-wrap aw-footer">
        <span>Academy by Richard Winner Duvor</span>
      </footer>
    </div>
  );
}
