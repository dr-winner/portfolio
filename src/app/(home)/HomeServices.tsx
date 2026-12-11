import Link from "next/link";
import { sampleDeliverableHref } from "@/content/site";

const testSteps = [
  ["Scope & written authorisation", "Agree on targets, accounts, test windows, exclusions, and a point of contact before any testing."],
  ["Automated & manual Burp testing", "Use automated checks for coverage and manual Burp Suite testing to validate access control, auth, and input handling within scope."],
  ["Same-day critical notification", "Flag confirmed critical issues the same day through the agreed channel, without waiting for the report."],
  ["CVSS v3.1 report", "Deliver an executive summary, rated findings, impact, and fixes your engineers can prioritise."],
  ["Retest", "After your team ships fixes, retest the agreed findings and report what is resolved or still open."],
] as const;

export function HomeServices() {
  return (
    <>
      <section id="services" className="wrap section freelance-section" aria-labelledby="services-title">
        <p className="mono section-kicker">01 / Practice</p>
        <h2 className="heading" id="services-title">What I do.</h2>
        <div className="closing-grid service-grid">
          <article className="closing-card">
            <p className="mono closing-card-label">Security review</p>
            <h3>Web &amp; API security</h3>
            <p className="closing-card-copy">I test access control, authentication, and injection risk within an agreed scope, document findings and fixes in a CVSS v3.1 report, and retest after remediation.</p>
            <Link className="closing-card-action" href={sampleDeliverableHref}>See sample report <span aria-hidden="true">↗</span></Link>
          </article>
          <article className="closing-card">
            <p className="mono closing-card-label">Freelance development</p>
            <h3>Next.js / Supabase builds &amp; fixes</h3>
            <p className="closing-card-copy">For freelance clients, I build Next.js features and fix bugs in existing apps, including auth, APIs and Supabase/Postgres. I document what changed and how to verify the fix.</p>
            <Link className="closing-card-action" href="/work/careeros">See the CareerOS case study <span aria-hidden="true">↗</span></Link>
          </article>
        </div>
      </section>
      <section className="wrap section freelance-section freelance-process" id="how-i-test" aria-labelledby="testing-title">
        <p className="mono section-kicker">02 / Process</p>
        <h2 className="heading" id="testing-title">How I test.</h2>
        <ol className="test-steps" role="list">
          {testSteps.map(([title, description], index) => (
            <li key={title}>
              <span className="mono" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
