import { Contours } from "@/components/site/Contours";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { CertificationCard } from "@/components/site/CertificationCard";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { cvDownloadName, cvHref, mailto } from "@/content/site";
import { skills } from "@/content/skills";
import "./profile-editorial.css";

export const metadata = pageMetadata("about", "Richard Winner Duvor’s experience in application, AI and AWS cloud security, including labs, certifications and CV.");

const tracks = [
  { group: "security", heading: "Security experience", id: "experience", number: "01" },
  { group: "work", heading: "Work experience", id: "engineering-experience", number: "02" },
  { group: "community", heading: "Security education", id: "security-education", number: "03" },
] as const;

const evidence = [
  {
    label: "Assess / Web & API",
    title: "From finding to fix",
    detail: "An authorised NetworkWalks training assessment of a simulated healthcare portal. The report connects severity to remediation.",
    artifact: "Sample deliverable",
    href: "/work/healthcare-portal-pentest-lab#sample-deliverable",
  },
  {
    label: "Build / AI & LLM",
    title: "When an agent needs approval",
    detail: "Five synthetic test scenarios show how policy controls decide what an AI agent can do. No live model calls.",
    artifact: "Agent security lab",
    href: "/work/llm-agent-security-lab",
  },
  {
    label: "Verify / Cloud",
    title: "Detections as reviewable code",
    detail: "Six AWS detections defined in Terraform, mapped to MITRE ATT&CK, and checked in CI.",
    artifact: "Detection case study",
    href: "/work/aws-threat-detection-as-code",
  },
] as const;

export default function AboutPage() {
  return (
    <div className="profile-editorial profile-dossier">
      <section className="profile-surface portfolio-surface" data-enter="" aria-labelledby="profile-title">
        <Contours />
        <div className="editorial-container profile-hero">
          <header>
            <p className="profile-label">About / drWinner</p>
            <h1 id="profile-title">Richard Winner Duvor<span>.</span></h1>
            <p className="profile-subtitle">Application, AI &amp; Cloud Security Engineer</p>
            <p className="profile-intro">I test web apps, APIs, AI agents and AWS environments, and document how to fix and verify the findings.</p>
            <div className="profile-actions">
              <a className="profile-primary" href={cvHref} download={cvDownloadName}>Download CV <span aria-hidden>↓</span></a>
              <Link className="profile-inline" href="/contact">Work with me <span aria-hidden>↗</span></Link>
            </div>
          </header>

          <aside className="profile-blueprint" aria-labelledby="approach-title">
            <div className="profile-blueprint-bar">
              <p className="profile-label" id="approach-title">Working style</p>
              <span aria-hidden>RW / 01</span>
            </div>
            <ol className="profile-process">
              <li><span aria-hidden>01</span><strong>Scope the work.</strong></li>
              <li><span aria-hidden>02</span><strong>Follow the evidence.</strong></li>
              <li><span aria-hidden>03</span><strong>Leave a fix the team can ship.</strong></li>
            </ol>
          </aside>
        </div>
      </section>

      <div className="editorial-container profile-content">
        <section className="profile-story" aria-labelledby="story-title">
          <div>
            <p className="profile-label">Background</p>
            <h2 id="story-title">Find the flaw.<br />Fix it in code.</h2>
          </div>
          <div className="profile-prose">
            <p>I focus on the points where systems decide who gets access to data or actions: API authorisation, tool permissions in AI agents, and IAM permissions and logging in AWS.</p>
            <p>At NetworkWalks, I completed an authorized web application assessment in a training lab and wrote a CVSS v3.1 report with remediation recommendations. My TechBiz Security internship covered ethical hacking and SOC work.</p>
            <p>Outside of training, I build small labs to test how controls behave and make the results easy for someone else to review.</p>
          </div>
        </section>

        <section className="profile-focus" aria-labelledby="focus-title">
          <p className="profile-label">Focus areas</p>
          <h2 id="focus-title">Where I work.</h2>
          <dl>
            {skills.slice(0, 3).map((group, index) => (
              <div key={group.title}>
                <span className="profile-index" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                <dt>{group.title}</dt>
                <dd>{group.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="profile-tracks">
          {tracks.map((track) => (
            <section className="profile-track" id={track.id} key={track.group} aria-labelledby={`${track.id}-title`}>
              <div className="profile-track-head">
                <p className="profile-label">Timeline / {track.number}</p>
                <h2 id={`${track.id}-title`}>{track.heading}</h2>
              </div>
              <ol className="profile-timeline">
                {experience.filter((item) => item.group === track.group).map((item) => (
                  <li key={`${item.org}-${item.title}`}>
                    <p className="profile-date">{item.period}{item.current && <span>Current</span>}</p>
                    <h3>{item.title}</h3>
                    <p className="profile-org">{item.org}</p>
                    {item.description && <p>{item.description}</p>}
                    {item.tags.length > 0 && <ul className="profile-tags" aria-label="Topics">{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        <div className="profile-learning">
          <section className="profile-education" aria-labelledby="education-title">
            <p className="profile-label">Formal studies</p>
            <h2 id="education-title">Education.</h2>
            <p className="profile-date">{profile.education.period}</p>
            <h3>{profile.education.degree}</h3>
            <p>{profile.education.school}</p>
          </section>
          <section id="certifications" aria-labelledby="certifications-title">
            <p className="profile-label">Learning in public</p>
            <h2 id="certifications-title">Certifications.</h2>
            <CertificationCard />
          </section>
        </div>

        <section className="profile-evidence" id="evidence" aria-labelledby="evidence-title">
          <p className="profile-label">Selected evidence</p>
          <h2 id="evidence-title">What that looks like in practice.</h2>
          <ul className="profile-card-grid">
            {evidence.map(({ label, title, detail, artifact, href }) => (
              <li key={href}>
                <Link className="profile-feature-card" href={href}>
                  <span className="profile-label">{label}</span>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                  <span className="profile-card-action">{artifact} <span aria-hidden="true">→</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="profile-next" aria-labelledby="next-title">
          <div>
            <p className="profile-label">Next / selected work</p>
            <h2 id="next-title">See the evidence<br />behind the method.</h2>
          </div>
          <div className="profile-actions">
            <Link className="profile-primary" href="/work">Explore the work <span aria-hidden>↗</span></Link>
            <a className="profile-inline" href={mailto}>Email me <span aria-hidden>↗</span></a>
          </div>
        </section>
      </div>
    </div>
  );
}
