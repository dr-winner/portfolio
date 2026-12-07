import type { Metadata } from "next";
import Link from "next/link";
import { CopyEmail } from "@/components/site/CopyEmail";
import { cvHref, mailto, site } from "@/content/site";
import "../about/profile-editorial.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Open to application security and product security roles, including remote work.",
  alternates: { canonical: "/contact" },
};

const links = [
  { href: site.links.linkedin, label: "LinkedIn", detail: "Professional profile", icon: "IN", external: true },
  { href: site.links.github, label: "GitHub", detail: "Projects and source code", icon: "GH", external: true },
  { href: site.links.x, label: "X", detail: "@dr_winner6", icon: "X", external: true },
  { href: cvHref, label: "Download CV", detail: "PDF résumé", icon: "CV", external: false },
];

const topics = [
  {
    title: "Hiring for a role",
    detail: "Application security, product security, or AI/LLM security roles.",
    action: "Draft a hiring email",
    subject: "AppSec role inquiry",
    fields: ["Role and team:", "What the team is working on:", "Remote or onsite:", "Timeline:"],
  },
  {
    title: "Working together",
    detail: "A project involving web apps, APIs, or AI features.",
    action: "Draft a project email",
    subject: "Security project inquiry",
    fields: ["What you’re building:", "What you’d like to discuss:", "Timeline:"],
  },
  {
    title: "Discussing the work",
    detail: "A question about a case study, a lab, or how I approached a problem.",
    action: "Draft a question",
    subject: "Question about your portfolio",
    fields: ["Case study or project:", "My question:"],
  },
] as const;

function draftHref(subject: string, fields: readonly string[]) {
  const body = ["Hi Richard,", "", ...fields, "", "Thanks,"].join("\r\n");
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function ContactPage() {
  return (
    <div className="profile-editorial profile-contact">
      <section className="profile-surface" aria-labelledby="contact-title">
        <div className="editorial-container profile-hero">
          <header>
            <p className="profile-label">Contact / drWinner</p>
            <h1 id="contact-title">Let’s talk<span>.</span></h1>
            <p className="profile-subtitle">About the work.</p>
            <p className="profile-intro">I’m open to application security and product security roles, including remote work. Email is the best way to reach me.</p>
            <Link className="profile-inline" href="/work">Browse my work <span aria-hidden>↗</span></Link>
          </header>

          <section className="profile-blueprint profile-mail" aria-labelledby="direct-title">
            <div className="profile-blueprint-bar">
              <h2 id="direct-title" className="profile-label">Direct contact</h2>
              <span aria-hidden>01 / EMAIL</span>
            </div>
            <div className="profile-mail-content">
              <svg className="profile-mail-glyph" width="45" height="45" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="7" y="12" width="34" height="24" rx="5" />
                <path d="m8 16 16 11 16-11M31 5h12v11m0-11L30 18" />
              </svg>
              <a className="profile-email" href={mailto}>{site.email}</a>
              <div className="profile-actions">
                <a className="profile-primary" href={mailto}>Open email app <span aria-hidden>↗</span></a>
                <CopyEmail variant="icon" />
              </div>
            </div>
          </section>
        </div>
      </section>

      <div className="editorial-container profile-content">
        <section className="profile-first-note" id="email-topics" aria-labelledby="first-note-title">
          <p className="profile-label">Start a conversation</p>
          <h2 id="first-note-title">What’s on your mind?</h2>
          <p className="profile-panel-intro">Choose a topic to open an editable draft in your email app. Nothing is sent until you send it.</p>
          <ul className="profile-card-grid">
            {topics.map(({ title, detail, action, subject, fields }, index) => (
              <li key={title}>
                <div className="profile-feature-card">
                  <span className="profile-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                  <a className="profile-card-action" href={draftHref(subject, fields)}>{action} <span aria-hidden="true">→</span></a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="profile-elsewhere" aria-labelledby="elsewhere-title">
          <div>
            <p className="profile-label">Elsewhere</p>
            <h2 id="elsewhere-title">Find me online.</h2>
          </div>
          <ul>
            {links.map(({ href, label, detail, icon, external }) => (
              <li key={label}>
                <a href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} download={!external || undefined}>
                  <span className="profile-icon" aria-hidden>{icon}</span>
                  <span><strong>{label}</strong><small>{detail}</small></span>
                  <span className="profile-jump" aria-hidden>{external ? "↗" : "↓"}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="profile-next profile-report" aria-labelledby="report-title">
          <div>
            <p className="profile-label">Responsible disclosure</p>
            <h2 id="report-title">Found an issue?</h2>
            <p>Use the security reporting guidance for this site.</p>
          </div>
          <Link className="profile-inline" href="/security#report">View reporting guidance <span aria-hidden>↗</span></Link>
        </section>
      </div>
    </div>
  );
}
