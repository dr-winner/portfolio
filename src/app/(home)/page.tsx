import { EditorialHeader, EditorialFooter } from "@/components/site/EditorialNavigation";
import type { Viewport } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { contactTopics, draftHref } from "@/content/contact-topics";
import { CopyEmail } from "@/components/site/CopyEmail";
import { portfolioHeadline, mailto, sampleDeliverableHref, site } from "@/content/site";
import {
  personSchema,
  profilePageSchema,
  webSiteSchema,
} from "@/lib/structured-data";
import { TrustDiagram } from "./TrustDiagram";
import { LegacyHomeLinks } from "./LegacyHomeLinks";
import { HomeSelectedWork } from "./HomeSelectedWork";
import { HomeServices } from "./HomeServices";
import "./premium-home.css";

export const viewport: Viewport = {
  themeColor: "#f6f5f0",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const aboutHighlights = [
  {
    label: "01 / Experience",
    title: "Security & research training",
    detail: "Web security training at NetworkWalks, ethical hacking and SOC at TechBiz Security, and LLM evaluation at DataMaker.",
    href: "/about#experience",
    action: "Security experience",
  },
  {
    label: "02 / Credentials",
    title: "Certifications & labs",
    detail: "AWS Certified Cloud Practitioner, Google Cybersecurity Professional Certificate, and ongoing PortSwigger Web Security Academy labs.",
    href: "/about#certifications",
    action: "View certifications",
  },
  {
    label: "03 / Public work",
    title: "Security writing & open labs",
    detail: "Open-source security labs on GitHub covering API pentesting, LLM security and AWS, plus technical writing on application security.",
    href: "/writing",
    action: "Read my writing",
  },
] as const;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ verdict?: string | string[] }>;
}) {
  const { verdict } = await searchParams;
  if (verdict === "hold" || verdict === "draft" || verdict === "full") {
    redirect(`/release-room?verdict=${verdict}#release-room`);
  }

  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const schemas = [personSchema(), webSiteSchema(), profilePageSchema()];
  return (
    <div className="premium-home">
      {schemas.map((schema) => (
        <script
          key={schema["@type"]}
          nonce={nonce}
          suppressHydrationWarning
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
          }}
        />
      ))}
      <LegacyHomeLinks />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <EditorialHeader />
      <main id="main" tabIndex={-1}>
        <section className="hero-surface" data-enter="" aria-labelledby="hero-title">
          <svg className="hero-contours" aria-hidden="true" viewBox="0 0 1440 720" preserveAspectRatio="none">
            {Array.from({ length: 34 }, (_, i) => (
              <path key={i} d={`M280 ${760 + i * 4} Q590 ${730 - i * 9} 860 ${560 + i * 4} T1490 ${90 + i * 16}`} />
            ))}
          </svg>
          <div className="wrap hero">
            <div className="hero-intro">
              <p className="hero-byline" aria-label={site.name}>
                {site.name.split(" ").map((word, index) => (
                  <Fragment key={word}>
                    {index > 0 ? " " : null}
                    <span className="name-word" aria-hidden="true">
                      {Array.from(word).map((letter, offset) => (
                        <span className="name-letter" key={offset}><span>{letter}</span></span>
                      ))}
                    </span>
                  </Fragment>
                ))}
              </p>
              <h1 id="hero-title">
                {portfolioHeadline.map((line, index) => (
                  <span key={line}>{index > 0 && " "}{line}</span>
                ))}
              </h1>
              <p className="hero-copy">
                I test web apps, APIs, AI agents and AWS environments for security flaws, then help teams fix them in code.
              </p>
              <div className="actions">
                <a className="primary" href="#work">
                  View my work
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" className="button-icon">
                    <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                <a className="hero-secondary" href="#contact">
                  Work with me
                  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none">
                    <path d="M4 4l12 12M5 16h11V5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>
              <div className="hero-credentials">
                <Link href={sampleDeliverableHref}>
                  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none">
                    <path d="M4 2h8l4 4v12H4zM11 2v5h5M7 10h6m-6 4h4" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
                  </svg>
                  See sample report <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
            <div className="hero-demo">
              <TrustDiagram />
            </div>
          </div>
        </section>
        <HomeServices />
        <HomeSelectedWork />
        <section
          className="section about"
          id="about"
          aria-labelledby="about-title"
        >
          <div className="wrap about-grid">
            <div>
              <p className="mono section-kicker">04 / About</p>
              <h2 id="about-title" className="heading closing-heading">
                <span className="closing-word"><span>Find the flaw.</span></span>
                <br />
                <span className="closing-word closing-accent"><span>Fix it in code.</span></span>
              </h2>
            </div>
            <div>
              <p>
                I focus on who can access data and who can take action. That might mean checking whether an API exposes another account’s records or whether an AI agent can approve a refund.
              </p>
              <p>
                My reports show the impact, the code that needs to change and how to verify the fix.
              </p>
              <p>
                <Link className="plain about-link" href="/about">
                  See experience and credentials{" "}
                  <svg
                    className="about-link-arrow"
                    aria-hidden="true"
                    width="12"
                    height="12"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M3 13 13 3M5 3h8v8"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </p>
            </div>
          </div>
          <ul className="wrap closing-grid about-highlights" aria-label="Experience and credentials" role="list">
            {aboutHighlights.map(({ label, title, detail, href, action }) => (
              <li key={href}>
                <Link className="closing-card" href={href}>
                  <span className="mono closing-card-label">{label}</span>
                  <h3>{title}</h3>
                  <span className="closing-card-copy">{detail}</span>
                  <span className="closing-card-action">{action} <span aria-hidden="true">→</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section
          id="contact"
          className="section contact-surface"
          aria-labelledby="contact-title"
        >
          <div className="wrap contact">
            <div>
              <p className="mono section-kicker">05 / Contact</p>
              <h2 id="contact-title" className="heading closing-heading">
                <a className="contact-title-link" href={mailto}>
                  <span>Let’s <span className="contact-title-accent">talk.</span></span>
                </a>
              </h2>
              <p className="closing-contact-intro">
                {site.availability}
              </p>
            </div>
            <div className="closing-contact-panel">
              <p className="mono section-kicker">Direct email</p>
              <a className="closing-contact-email" href={mailto}>{site.email}</a>
              <div className="closing-contact-actions">
                <a className="primary" href={mailto}>
                  Email Richard{" "}
                  <span aria-hidden="true">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="button-icon"
                    >
                      <path
                        d="M3 13 13 3M5 3h8v8"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </a>
                <CopyEmail variant="icon" />
              </div>
              <Link className="plain more-contact" href="/contact">More ways to reach me</Link>
            </div>
          </div>
          <div className="wrap closing-topics">
            <p className="mono section-kicker" id="contact-topics-title">Start with a draft</p>
            <ul className="closing-grid" aria-labelledby="contact-topics-title" role="list">
              {contactTopics.map(({ title, detail, action, subject, fields }) => (
                <li key={subject}>
                  <a className="closing-card" href={draftHref(subject, fields)}>
                    <h3>{title}</h3>
                    <span className="closing-card-copy">{detail}</span>
                    <span className="closing-card-action">{action} <span aria-hidden="true">→</span></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <EditorialFooter />
    </div>
  );
}
