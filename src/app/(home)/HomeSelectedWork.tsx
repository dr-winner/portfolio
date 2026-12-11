import Link from "next/link";

const cases = [
  {
    id: "01", theme: "portal", field: "Web / API security", type: "Authorised NetworkWalks training lab",
    title: "Healthcare Portal Pentest",
    summary: "An assessment of a simulated portal, documented with a CVSS v3.1 report and fixes. No real client or patient data was involved.",
    proof: "Sample deliverable", href: "/work/healthcare-portal-pentest-lab#sample-deliverable",
  },
  {
    id: "02", theme: "agent", field: "Next.js / Postgres", type: "Independent product",
    title: "CareerOS",
    summary: "An independent Next.js build that shows how I work with Clerk auth, Prisma and Neon Postgres, and verify payment status before granting subscription access.",
    proof: "Live product", href: "/work/careeros",
    demo: { label: "Live demo", href: "https://careeros.live/" },
  },
  {
    id: "03", theme: "cloud", field: "Cloud detection", type: "Independent build",
    title: "AWS Threat Detection as Code",
    summary: "Six detections defined in Terraform, mapped to MITRE ATT&CK and checked in CI.",
    proof: "6 detections", href: "/work/aws-threat-detection-as-code",
  },
  {
    id: "04", theme: "design", field: "AI / LLM security", type: "Independent build",
    title: "LLM & Tool-Using Agent Security Lab",
    summary: "A TypeScript lab that demonstrates server-side access controls for AI tools with synthetic data and no live model calls.",
    proof: "5 test scenarios", href: "/work/llm-agent-security-lab",
  },
] as const;

function CaseVisual({ theme }: { theme: (typeof cases)[number]["theme"] }) {
  return (
    <svg viewBox="0 0 320 144" fill="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {theme === "agent" && <>
          <path d="M31 72h258" strokeDasharray="4 7" opacity=".6"/>
          <rect x="47" y="51" width="61" height="42" rx="7" />
          <path d="m61 67 7 5-7 5m15 0h17M108 72h27m50 0h28"/>
          <path d="M160 41c11 8 25 10 25 10v18c0 15-10 26-25 33-15-7-25-18-25-33V51s14-2 25-10Z" fill="#102357" />
          <path d="m150 71 7 7 13-14" className="case-art-accent"/>
          <rect x="213" y="51" width="61" height="42" rx="7" />
          <path d="M227 63h31m-31 9h23m-23 9h28"/>
        </>}
        {theme === "portal" && <>
          <rect x="73" y="30" width="174" height="86" rx="9"/>
          <path d="M73 50h174M95 40h1m9 0h1m9 0h1M99 90h50"/>
          <path d="M102 76h42m-21-10v20" className="case-art-accent"/>
          <rect x="168" y="64" width="55" height="37" rx="5"/>
          <path d="M180 77h31m-31 10h22"/>
        </>}
        {theme === "cloud" && <>
          <path d="M33 99h254M43 83l45 4 26-31 32 18 27-37 33 36 29-13 37 19" opacity=".8"/>
          <path d="M57 99V79m43 20V71m43 28V89m43 10V56m43 43V79m43 20V88"/>
          <circle cx="173" cy="37" r="5" className="case-art-accent"/>
          <circle cx="114" cy="56" r="4" className="case-art-accent"/>
        </>}
        {theme === "design" && <>
          <path d="M47 73h226" opacity=".42" strokeDasharray="4 7"/>
          <circle cx="87" cy="73" r="19"/><circle cx="233" cy="73" r="19"/>
          <rect x="135" y="44" width="50" height="58" rx="9"/>
          <path d="m148 72 8 8 16-16" className="case-art-accent"/>
          <path d="M107 73h28m50 0h28M82 73h10m136 0h10"/>
        </>}
      </g>
    </svg>
  );
}

function CaseArrow() {
  return (
    <svg className="case-arrow" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false">
      <path d="M4 12 12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HomeSelectedWork() {
  return (
    <section id="work" className="wrap section work-showcase" aria-labelledby="work-title">
      <span id="selected-work" />
      <p className="mono section-kicker">03 / Selected work</p>
      <div className="sect-head">
        <div>
          <h2 className="heading" id="work-title">The work.</h2>
          <p className="work-deck">See an authorised training assessment, independent security projects, and a live build that shows how I work with authentication and data.</p>
        </div>
        <Link className="work-index-link" href="/work">Full work index <CaseArrow /></Link>
      </div>
      <div className="case-grid">
        {cases.map((project) => (
          <article className="case-tile" key={project.id} data-theme={project.theme}>
            <div className="case-art">
              <div className="mono case-art-label"><span>{project.field}</span><span>{project.id} / 04</span></div>
              <CaseVisual theme={project.theme} />
              <span className="case-art-proof mono">{project.proof}</span>
            </div>
            <div className="case-info">
              <p className="mono case-type">{project.type}</p>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <div className="case-links">
                <Link href={project.href} aria-label={`Read the case study: ${project.title}`}>
                  Read the case study <CaseArrow />
                </Link>
                {"demo" in project && <a href={project.demo.href}>{project.demo.label} <CaseArrow /></a>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
