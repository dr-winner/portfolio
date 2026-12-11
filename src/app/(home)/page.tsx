import { EditorialHeader, EditorialFooter } from "@/components/site/EditorialNavigation";
import type { Viewport } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { contactTopics, draftHref } from "@/content/contact-topics";
import { CopyEmail } from "@/components/site/CopyEmail";
import { cvDownloadName, cvHref, portfolioHeadline, portfolioSubline, mailto, sampleDeliverableHref, site } from "@/content/site";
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
    label: "01 / Engineering",
    title: "Frontend Engineer · Synchora Health",
    detail: "I build role-aware staff views and validate form inputs in patient and staff workflows.",
    href: "/about#engineering-experience",
    action: "Engineering experience",
  },
  {
    label: "02 / Internships",
    title: "Security & research internships",
    detail: "Web security training at NetworkWalks, ethical hacking and SOC at TechBiz Security, and LLM evaluation at DataMaker.",
    href: "/about#experience",
    action: "Security experience",
  },
  {
    label: "03 / Credentials",
    title: "Certifications & training",
    detail: "Security, cloud, database engineering and data analytics. In-progress training is marked separately.",
    href: "/about#certifications",
    action: "View certifications",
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
        <div className="hero-surface">
          <section className="wrap hero" aria-labelledby="hero-title">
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
              <h1 id="hero-title">{portfolioHeadline}</h1>
              <p className="hero-copy">{portfolioSubline}</p>
              <div className="actions">
                <a className="primary" href="#contact">
                  Work with me{" "}
                  <span aria-hidden="true">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="button-icon"
                    >
                      <path
                        d="M3 3l10 10M13 5v8H5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </a>
                <a className="hero-download" href={cvHref} download={cvDownloadName}>Download CV <span aria-hidden="true">↓</span></a>
              </div>
              <div className="hero-credentials">
                <Link href={sampleDeliverableHref}>See sample report <span aria-hidden="true">↗</span></Link>
              </div>
            </div>
            <div className="hero-demo">
              <TrustDiagram />
            </div>
          </section>
        </div>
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
                A <span className="closing-word"><span>builder’s eye</span></span>
                <br />
                for <span className="closing-word closing-accent"><span>security.</span></span>
              </h2>
            </div>
            <div>
              <p>
                I came to AppSec through frontend engineering. At Synchora Health,
                I build role-aware interfaces for staff and work on input validation
                across patient and staff workflows. That work taught me to ask not
                just what the interface shows, but what the system actually allows.
              </p>
              <p>
                I bring that perspective to web apps, APIs, and AI agents. I want
                the team reading a finding to know why it matters, what to change,
                and how to check that the fix holds.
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
                {site.availability} For full-time or contract roles, I’m also open to frontend engineering.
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
            <ul className="closing-grid closing-topic-grid" aria-labelledby="contact-topics-title" role="list">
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
