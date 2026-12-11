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
      <section id="services" className="wrap section practice-section" aria-labelledby="services-title">
        <p className="mono section-kicker">01 / Practice</p>
        <h2 className="heading" id="services-title">What I do.</h2>
        <div className="closing-grid service-grid">
          <article className="closing-card">
            <h3>Web &amp; API Security</h3>
            <p className="closing-card-copy">I test access control, authentication, business logic and injection risk with Burp Suite, document findings in a CVSS v3.1 report, and retest after remediation.</p>
            <Link className="closing-card-action" href={sampleDeliverableHref}>See sample report <span aria-hidden="true">↗</span></Link>
          </article>
          <article className="closing-card">
            <h3>AI &amp; LLM Security</h3>
            <p className="closing-card-copy">I test RAG pipelines and tool-using agents for prompt injection, cross-tenant data leakage and over-privileged tool calls, then enforce authorization boundaries in code.</p>
            <Link className="closing-card-action" href="/work/llm-agent-security-lab">Explore the AI security lab <span aria-hidden="true">↗</span></Link>
          </article>
          <article className="closing-card">
            <h3>Cloud Security (AWS)</h3>
            <p className="closing-card-copy">I build detection-as-code rules in Terraform mapped to MITRE ATT&amp;CK and review AWS configurations around IAM, metadata exposure and logging.</p>
            <Link className="closing-card-action" href="/work/aws-threat-detection-as-code">See AWS detection lab <span aria-hidden="true">↗</span></Link>
          </article>
        </div>
      </section>
      <section className="wrap section practice-section practice-process" id="how-i-test" aria-labelledby="testing-title">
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
