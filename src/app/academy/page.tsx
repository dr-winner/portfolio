import Link from "next/link";
import { EditorialFooter, EditorialHeader } from "@/components/site/EditorialNavigation";
import { AcademyWaitlist } from "@/components/academy/AcademyWaitlist";
import { AcademySignOut } from "@/components/academy/AcademySignOut";
import { academyDestination, academyMemberPath, readAcademyConfig } from "@/lib/academy-access";
import { hasAcademySession } from "@/lib/academy-member";

const tracks = ["Foundations & trust boundaries", "Application security", "AI & LLM defense"];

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
    ? "That invite code wasn’t recognized. Check that you copied the full code."
    : params.error === "unavailable" ? "Invite sign-in isn’t available yet." : null;

  return (
    <div className="academy-directory">
      <EditorialHeader />
      <main id="main" tabIndex={-1}>
        <section className="ac-cover" aria-labelledby="academy-title">
          <div className="ac-width ac-cover__layout">
            <div className="ac-cover__copy">
              <p className="ac-kicker"><span /> drWinner / Academy</p>
              <h1 id="academy-title">Security<br /><em>by design.</em></h1>
              <p>A private learning studio for approved students. Work through visual lessons and design exercises at your own pace.</p>
              <ul className="ac-access-tracks" aria-label="Academy tracks">
                {tracks.map((track) => <li key={track}>{track}</li>)}
              </ul>
              <div className="ac-actions"><a className="ac-link" href="#apply">Request an invitation</a><Link className="ac-link" href="/">Back to portfolio</Link></div>
            </div>
            <section className="ac-access-card" aria-labelledby="access-title">
              <p className="ac-kicker"><span /> Invite only</p>
              <h2 id="access-title">{signedIn ? "Welcome back." : "Student sign-in."}</h2>
              {signedIn ? (
                <div className="ac-actions">
                  <a className="ac-link ac-link--primary" href={academyMemberPath(destination)}>Continue to the Academy</a>
                  <AcademySignOut />
                </div>
              ) : (
                <>
                  <p>Use the individual invite code Richard gave you. There’s no public signup.</p>
                  {enabled ? (
                    <form className="ac-access-form" method="post" action="/academy/sign-in">
                      <input type="hidden" name="next" value={destination} />
                      <label htmlFor="academy-code">Invite code</label>
                      <input id="academy-code" type="password" name="code" autoComplete="current-password" autoCapitalize="none" spellCheck={false} required maxLength={80} />
                      {error && <p role="alert">{error}</p>}
                      <button className="ac-link ac-link--primary" type="submit">Sign in</button>
                    </form>
                  ) : (
                    <p role="status">Invite sign-in isn’t open yet. You can still request an invitation below.</p>
                  )}
                </>
              )}
            </section>
          </div>
        </section>
        <div className="ac-width ac-access-apply"><AcademyWaitlist /></div>
      </main>
      <EditorialFooter />
    </div>
  );
}
