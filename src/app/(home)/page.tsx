import { EditorialHeader, EditorialFooter } from "@/components/site/EditorialNavigation";
import type { Viewport } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cvDownloadName, cvHref, mailto, site } from "@/content/site";
import {
  personSchema,
  profilePageSchema,
  webSiteSchema,
} from "@/lib/structured-data";
import { TrustDiagram } from "./TrustDiagram";
import { LegacyHomeLinks } from "./LegacyHomeLinks";
import "./premium-home.css";

export const viewport: Viewport = {
  themeColor: "#f6f5f0",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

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
      <EditorialHeader home />
      <main id="main" tabIndex={-1}>
        <div className="hero-surface">
          <section className="wrap hero" aria-labelledby="hero-title">
            <div className="hero-intro">
              <h1 id="hero-title" aria-label={site.name}>
                {site.name.split(" ").map((word, index) => (
                  <Fragment key={word}>
                    {index > 0 ? " " : null}
                    <span className="name-word" aria-hidden="true">
                      {Array.from(word).map((letter, offset) => (
                        <span className="name-letter" key={offset}>
                          <span>{letter}</span>
                        </span>
                      ))}
                    </span>
                  </Fragment>
                ))}
              </h1>
              <p className="hero-role">Application &amp; AI/LLM Security Engineer</p>
              <ul className="hero-focus" aria-label="Focus areas" role="list">
                <li>Web &amp; API Pentesting</li>
                <li>AI Agent Security</li>
                <li>Bug Hunting</li>
              </ul>
              <p className="hero-tagline">
                Security, <em>by design.</em>
              </p>
              <p className="hero-copy">
                I review how web apps, APIs, and AI agents handle trust, then turn
                what I find into fixes engineers can ship.
              </p>
              <div className="actions">
                <a className="primary" href="#work">
                  Explore selected work{" "}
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
                <a className="plain hero-cv" href={cvHref} download={cvDownloadName}>
                  Download CV
                </a>
              </div>
            </div>
            <div className="hero-demo">
              <TrustDiagram />
            </div>
          </section>
        </div>
        <section className="wrap proof" aria-label="Portfolio proof points">
          <div>
            <strong>05</strong>
            <span>AI lab scenarios</span>
          </div>
          <div>
            <strong>06</strong>
            <span>AWS detections</span>
          </div>
          <div>
            <strong>02</strong>
            <span>Earned credentials</span>
          </div>
        </section>
        <section
          id="work"
          className="wrap section"
          aria-labelledby="work-title"
        >
          <span id="selected-work" />
          <p className="mono section-kicker">01 / Selected work</p>
          <div className="sect-head">
            <h2 className="heading" id="work-title">
              The work.
            </h2>
            <Link className="plain" href="/work">
              Full work index
            </Link>
          </div>
          <div className="work-list">
            <details className="project" open>
              <summary>
                <span className="mono number">01</span>
                <span className="title">
                  LLM &amp; Tool-Using Agent Security Lab
                </span>
                <span className="tag mono">AI security</span>
                <span className="plus" aria-hidden="true">
                  +
                </span>
              </summary>
              <div className="project-body">
                <p>
                  A self-built TypeScript lab that tests five agent security
                  scenarios and shows which application control decides the
                  outcome. Synthetic fixtures; no live model calls.
                </p>
                <Link href="/work/llm-agent-security-lab">
                  Read the case study
                </Link>
                <Link className="related-link" href="/release-room">
                  Try The 17:42 Release
                </Link>
              </div>
            </details>
            <details className="project">
              <summary>
                <span className="mono number">02</span>
                <span className="title">Healthcare Portal Assessment</span>
                <span className="tag mono">Web / API</span>
                <span className="plus" aria-hidden="true">
                  +
                </span>
              </summary>
              <div className="project-body">
                <p>
                  An authorized training assessment of a simulated healthcare
                  portal, with a severity-rated report and remediation
                  recommendations.
                </p>
                <Link href="/work/healthcare-portal-pentest-lab">
                  Read the case study
                </Link>
                <Link className="related-link" href="/academy/resilient-clinic">
                  Try the Resilient Clinic
                </Link>
              </div>
            </details>
            <details className="project">
              <summary>
                <span className="mono number">03</span>
                <span className="title">AWS Threat Detection as Code</span>
                <span className="tag mono">Cloud</span>
                <span className="plus" aria-hidden="true">
                  +
                </span>
              </summary>
              <div className="project-body">
                <p>
                  Six AWS detections defined in Terraform, mapped to MITRE
                  ATT&amp;CK, and checked in CI.
                </p>
                <Link href="/work/aws-threat-detection-as-code">
                  Read the case study
                </Link>
              </div>
            </details>
            <details className="project">
              <summary>
                <span className="mono number">04</span>
                <span className="title">Ghostpass</span>
                <span className="tag mono">Threat modeling</span>
                <span className="plus" aria-hidden="true">
                  +
                </span>
              </summary>
              <div className="project-body">
                <p>
                  A design-stage threat model for a private API subscription
                  protocol, covering timing, replay, and metadata risks.
                </p>
                <Link href="/work/ghostpass">Read the case study</Link>
              </div>
            </details>
          </div>
        </section>
        <section
          className="section about"
          id="about"
          aria-labelledby="about-title"
        >
          <div className="wrap about-grid">
            <div>
              <p className="mono section-kicker">02 / About</p>
              <h2 id="about-title" className="heading">
                A builder’s eye
                <br />
                for security.
              </h2>
            </div>
            <div>
              <p>
                I came to AppSec through software engineering. That means I care
                about how a finding gets fixed just as much as how it was found.
              </p>
              <p>
                Open to application security and product security work,
                including with remote teams.
              </p>
              <p>
                <Link className="plain" href="/about">
                  More about my background
                </Link>
              </p>
            </div>
          </div>
        </section>
        <section
          id="contact"
          className="section contact-surface"
          aria-labelledby="contact-title"
        >
          <div className="wrap contact">
            <div>
              <p className="mono section-kicker">03 / Contact</p>
              <h2 id="contact-title" className="heading">
                <a href={mailto}>Let’s talk.</a>
              </h2>
            </div>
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
          </div>
        </section>
      </main>
      <EditorialFooter />
    </div>
  );
}
