import { EditorialHeader, EditorialFooter } from "@/components/site/EditorialNavigation";
import type { Viewport } from "next";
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
        <section className="wrap hero" aria-labelledby="hero-title">
          <div>
            <div className="mb-6 border-l-2 border-[var(--blue)] pl-3 sm:mb-8 sm:pl-4">
              <p className="flex flex-col gap-1">
                <span className="text-[clamp(1.25rem,2.6vw,1.9rem)] font-bold leading-[1.12] tracking-[-0.04em] text-[var(--ink)]">
                  {site.name}
                </span>
                <span className="text-[clamp(.82rem,1.6vw,1rem)] font-semibold leading-snug text-[var(--blue)]">
                  AppSec · AI/LLM Security · Web Pentester · Bug Hunter
                </span>
              </p>
              <p className="mono text-[var(--dim)]">{site.location}</p>
            </div>
            <h1 id="hero-title">
              Security,<em>by design.</em>
            </h1>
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
              <a className="plain" href={cvHref} download={cvDownloadName}>
                View résumé
              </a>
            </div>
            <p className="hero-note mono">
              AppSec / Product security / AI security
            </p>
          </div>
          <TrustDiagram />
        </section>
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
                Based in Accra. Open to application security and product
                security work in Ghana and with remote teams.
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
          className="wrap section contact"
          aria-labelledby="contact-title"
        >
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
        </section>
      </main>
      <EditorialFooter />
    </div>
  );
}
