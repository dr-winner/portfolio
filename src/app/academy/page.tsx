import type { Metadata } from "next";
import Link from "next/link";
import { AcademySignOut } from "@/components/academy/AcademySignOut";
import { academyDestination, academyMemberPath, readAcademyConfig } from "@/lib/academy-access";
import { hasAcademySession } from "@/lib/academy-member";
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
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const destination = academyDestination(params.next);
  const signedIn = await hasAcademySession();
  const enabled = Boolean(readAcademyConfig());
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
            <a className="aw-button" href="#apply">Ask to join <span aria-hidden="true">↓</span></a>
          </div>
          <section className="aw-access" aria-labelledby="access-title">
            <p className="aw-note">For invited learners</p>
            <h2 id="access-title">{signedIn ? "Welcome back" : "Student sign-in"}</h2>
            {signedIn ? (
              <div className="aw-member-actions">
                <a className="aw-button" href={academyMemberPath(destination)}>Continue learning</a>
                <AcademySignOut />
              </div>
            ) : enabled ? (
              <>
                <p>Enter the invite code Richard sent you.</p>
                <form className="aw-form" method="post" action="/academy/sign-in">
                  <input type="hidden" name="next" value={destination} />
                  <label htmlFor="academy-code">Invite code</label>
                  <input id="academy-code" type="password" name="code" autoComplete="current-password" autoCapitalize="none" spellCheck={false} required maxLength={80} />
                  {error && <p role="alert">{error}</p>}
                  <button className="aw-button" type="submit">Sign in</button>
                </form>
              </>
            ) : (
              <p role="status">Sign-in isn’t open yet. You can still ask to join below.</p>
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
        <section className="aw-join" id="apply" aria-labelledby="join-title" tabIndex={-1}>
          <div>
            <h2 id="join-title">Want to join?</h2>
            <p>Tell Richard what you’d like to learn. The button opens an email draft for you to send.</p>
          </div>
          <a className="aw-button" href={inviteHref}>Email Richard for an invite <span aria-hidden="true">↗</span></a>
        </section>
      </main>
      <footer className="aw-wrap aw-footer">
        <span>Academy by Richard Winner Duvor</span>
      </footer>
    </div>
  );
}
