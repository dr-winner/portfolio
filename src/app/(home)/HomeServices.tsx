import Link from "next/link";
import { sampleDeliverableHref } from "@/content/site";

const testSteps = [
  ["Scope & written authorisation", "Agree on targets, accounts, test windows, exclusions, and a point of contact before any testing."],
  ["Automated & manual Burp testing", "Use automated checks for coverage and manual Burp Suite testing to validate access control, auth, and input handling within scope."],
  ["Same-day critical notification", "Flag confirmed critical issues the same day through the agreed channel, without waiting for the report."],
  ["CVSS v3.1 report", "Deliver an executive summary, rated findings, impact, and fixes your engineers can prioritise."],
  ["Retest", "After your team ships fixes, retest the agreed findings and report what is resolved or still open."],
] as const;

function ServiceIcon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

export function HomeServices() {
  return (
    <>
      <section id="services" className="wrap section practice-section" data-cinema-scene aria-labelledby="services-title">
        <p className="mono section-kicker">02 / Practice</p>
        <h2 className="heading" id="services-title">Security services.</h2>
        <div className="closing-grid service-grid">
          <article className="closing-card">
            <ServiceIcon path="M5 5h22q2 0 2 2v18q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 11h26M7 8h.1M10 8h.1M13 8h.1M11 16l-3 3 3 3m10-6 3 3-3 3m-4-7-2 8" />
            <h3>Web &amp; API Security</h3>
            <p className="closing-card-copy">I test access control, authentication, business logic and injection risk with Burp Suite, document findings in a CVSS v3.1 report, and retest after remediation.</p>
            <Link className="closing-card-action" href={sampleDeliverableHref}>See sample report <span aria-hidden="true">↗</span></Link>
          </article>
          <article className="closing-card">
            <ServiceIcon path="M8 8h16v16H8zM13 13h6v6h-6zM12 3v5m8-5v5m-8 16v5m8-5v5M3 12h5m-5 8h5m16-8h5m-5 8h5" />
            <h3>AI &amp; LLM Security</h3>
            <p className="closing-card-copy">I test RAG pipelines and tool-using agents for prompt injection, cross-tenant data leakage and over-privileged tool calls, then enforce authorization boundaries in code.</p>
            <Link className="closing-card-action" href="/work/llm-agent-security-lab">Explore the AI security lab <span aria-hidden="true">↗</span></Link>
          </article>
          <article className="closing-card">
            <ServiceIcon path="M10 24H9a6.5 6.5 0 0 1 .5-13 8 8 0 0 1 15 2 5.5 5.5 0 0 1 0 11H23M16 16l5 2v4q0 4-5 6-5-2-5-6v-4z" />
            <h3>Cloud Security (AWS)</h3>
            <p className="closing-card-copy">I build detection-as-code rules in Terraform mapped to MITRE ATT&amp;CK and review AWS configurations around IAM, metadata exposure and logging.</p>
            <Link className="closing-card-action" href="/work/aws-threat-detection-as-code">See AWS detection lab <span aria-hidden="true">↗</span></Link>
          </article>
        </div>
      </section>
      <section className="wrap section practice-section practice-process" data-cinema-scene id="how-i-test" aria-labelledby="testing-title">
        <p className="mono section-kicker">03 / Process</p>
        <h2 className="heading" id="testing-title">My testing process.</h2>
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
