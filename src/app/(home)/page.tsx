import { EditorialHeader, EditorialFooter } from "@/components/site/EditorialNavigation";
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
import { CinemaMotion } from "./CinemaMotion";
import { LegacyHomeLinks } from "./LegacyHomeLinks";
import { HomeSelectedWork } from "./HomeSelectedWork";
import { HomeServices } from "./HomeServices";
import "./premium-home.css";
import "./cinema-motion.css";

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
    <div className="premium-home cinematic-portfolio studio-layout">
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
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <EditorialHeader />
      <main id="main" tabIndex={-1} data-cinema-deck>
        <section className="portfolio-masthead" aria-labelledby="hero-title">
          <div className="mast-frame wrap">
            <CinemaMotion />
            <div className="mast-top mono">
              <span><i aria-hidden="true" /> Security / Portfolio</span>
              <span aria-hidden="true">RW—01</span>
            </div>
            <div className="mast-field" aria-hidden="true">
              <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" fill="none">
                <defs>
                  <linearGradient id="mast-trace" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
                    <stop stopColor="#421d0d"/><stop offset=".46" stopColor="#ed8246"/><stop offset=".67" stopColor="#ffbc84"/><stop offset="1" stopColor="#412619"/>
                  </linearGradient>
                </defs>
                <g className="mast-orbit" stroke="url(#mast-trace)" strokeWidth=".72">
                  {Array.from({ length: 22 }, (_, n) => (
                    <ellipse key={n} cx="500" cy="300" rx={156+n*8} ry={40+n*6} transform={`rotate(${n*4-34} 500 300)`} />
                  ))}
                </g>
                <path d="M500 65v470M245 300h510" stroke="#fdac785a" strokeDasharray="2 9" />
                <circle cx="500" cy="300" r="5" stroke="#ffb482" />
                <circle className="mast-node" cx="722" cy="256" r="4" fill="#ffd2af" />
              </svg>
            </div>
            <div className="mast-copy">
              <p className="mast-name" aria-label={site.name}>{site.name.split(" ").map((word) => <span key={word} aria-hidden="true">{word}</span>)}</p>
              <h1 id="hero-title">{portfolioHeadline.join(" ")}</h1>
              <p className="mast-summary">I test web apps, APIs, AI agents and AWS environments for security flaws, then help teams fix them in code.</p>
              <div className="mast-actions">
                <a className="mast-primary" href="#work">View my work <span aria-hidden="true">↓</span></a>
                <a href="#contact">Work with me <span aria-hidden="true">↗</span></a>
                <Link href={sampleDeliverableHref}>See sample report <span aria-hidden="true">↗</span></Link>
              </div>
            </div>
            <nav className="mast-index" aria-label="Explore the portfolio">
              <Link href={sampleDeliverableHref}><span aria-hidden="true">01</span> Web &amp; API Security <b aria-hidden="true">↗</b></Link>
              <Link href="/work/llm-agent-security-lab"><span aria-hidden="true">02</span> AI &amp; LLM Security <b aria-hidden="true">↗</b></Link>
              <Link href="/work/aws-threat-detection-as-code"><span aria-hidden="true">03</span> Cloud Security (AWS) <b aria-hidden="true">↗</b></Link>
            </nav>
          </div>
        </section>
        <HomeSelectedWork />
        <section className="wrap lab-gallery" data-cinema-scene aria-labelledby="lab-gallery-title">
          <header>
            <p className="mono section-kicker">Interactive lab</p>
            <h2 id="lab-gallery-title">AI agent security.</h2>
            <p>Follow a refund request from the agent to the policy check and audit log.</p>
            <Link href="/work/llm-agent-security-lab">Read the case study <span aria-hidden="true">↗</span></Link>
          </header>
          <TrustDiagram />
        </section>
        <HomeServices />
        <section
          className="section about"
          data-cinema-scene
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
          data-cinema-scene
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
