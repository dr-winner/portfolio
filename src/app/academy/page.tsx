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
  title: "Application Security Academy",
  description: "Start with a month of beginner cybersecurity, then learn application security through guided lab work on web apps, APIs, and AI features.",
};

const program = [
  {
    stage: "Month 1",
    title: "Cybersecurity foundations",
    detail: "Start at beginner level. Learn how networks, systems, and user accounts fit together, what can go wrong, and how basic security controls help.",
  },
  {
    stage: "After month 1",
    title: "Application Security",
    detail: "Focus on web and API security. Use authorized penetration testing to check defenses and recommend fixes, then apply those skills to AI and machine learning features, including LLMs.",
  },
];

const accessSteps = [
  { title: "Enter your email", detail: "Send a request to join." },
  { title: "Wait for approval", detail: "Richard reviews requests and sends approved learners an invite code." },
  { title: "Open the lab", detail: "Sign in with your code and start with the first lesson." },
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
            <p className="aw-note">Application Security program</p>
            <h1 id="academy-title">Think like an<br className="aw-break" /> AppSec engineer.</h1>
            <p className="aw-deck">Start with a month of cybersecurity basics. Then learn to spot risks and design fixes for web apps, APIs, and AI features. One program, from your first lesson to hands-on practice.</p>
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
        <section className="aw-practice aw-program" aria-labelledby="practice-title">
          <h2 id="practice-title">One program, two stages</h2>
          <ol role="list">
            {program.map(({ stage, title, detail }) => (
              <li key={stage}>
                <p className="aw-phase">{stage}</p>
                <h3>{title}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
          <div className="aw-lab">
            <h3>The Academy is your practice lab.</h3>
            <p>Work through visual lessons and simulated security decisions based on real-world problems. Learn at your own pace, without needing to attend a live class.</p>
          </div>
        </section>
        <section className="aw-practice aw-admission" aria-labelledby="admission-title">
          <h2 id="admission-title">How access works</h2>
          <ol role="list">
            {accessSteps.map(({ title, detail }, i) => (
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
