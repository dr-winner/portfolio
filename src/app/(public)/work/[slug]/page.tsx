import { Contours } from "@/components/site/Contours";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { CaseFigure } from "@/components/site/CaseFigure";
import { EvidenceReceipt } from "@/components/site/EvidenceReceipt";
import { getEvidenceReceipt } from "@/content/evidence";
import { CaseToc } from "@/components/site/CaseToc";
import { LiveLabCard } from "@/components/site/LiveLabCard";
import { Reveal } from "@/components/motion/Reveal";
import { getWork, publishedWork } from "@/content/work";
import "../work-showcase.css";

type Params = { slug: string };

export function generateStaticParams() {
  return publishedWork.map((item) => ({ slug: item.slug }));
}

/* Titles may carry a bracketed qualifier, e.g. "Healthcare Portal Pentest
   (NetworkWalks Training Lab)". The qualifier becomes the hero subtitle. */
function splitTitle(title: string): { main: string; sub: string | null } {
  const match = /^(.*?)\s*\((.+)\)\s*$/.exec(title);
  return match ? { main: match[1], sub: match[2] } : { main: title, sub: null };
}

/* The attack-paths section is written as five numbered paragraphs:
   "01. Title (CVSS 8.1 High, LLM01 / LLM06): detail". Parse them into table
   rows at build time; if a paragraph does not fit the shape, fall back to
   prose so no fact is ever dropped. */
type Finding = { id: string; title: string; cvss: string; severity: string; refs: string; detail: string };
const FINDING_RE = /^(\d{2})\. (.+?) \(CVSS ([\d.]+) (\w+), (.+?)\): ([\s\S]+)$/;

function parseFindings(paragraphs: string[]): Finding[] | null {
  const rows: Finding[] = [];
  for (const paragraph of paragraphs) {
    const match = FINDING_RE.exec(paragraph.trim());
    if (!match) return null;
    rows.push({ id: match[1], title: match[2], cvss: match[3], severity: match[4], refs: match[5], detail: match[6] });
  }
  return rows.length > 0 ? rows : null;
}

function FindingsTable({ findings }: { findings: Finding[] }) {
  return (
    <div className="findings-scroll mt-6" role="region" aria-label="Findings table" tabIndex={0}>
      <table className="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--surface-2)_42%,transparent)]">
            {["ID", "Finding", "Severity", "CVSS v3.1", "Status"].map((h) => (
              <th
                key={h}
                scope="col"
                className="whitespace-nowrap px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {findings.map((finding) => (
            <tr key={finding.id} className="border-b border-[var(--line)] align-top last:border-b-0">
              <td className="px-4 py-4 font-mono text-[11px] text-[var(--signal)]">{finding.id}</td>
              <td className="min-w-[260px] px-4 py-4">
                <p className="text-[13.5px] font-medium leading-[var(--leading-snug)] text-[var(--fg)]">
                  {finding.title}
                </p>
                <p className="mt-1.5 max-w-[52ch] text-[12.5px] leading-[var(--leading-body)] text-[var(--fg-muted)]">
                  {finding.detail}
                </p>
                <p className="mt-1.5 font-mono text-[10.5px] text-[var(--fg-subtle)]">{finding.refs}</p>
              </td>
              <td className="px-4 py-4">
                <span
                  className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] ${
                    finding.severity === "High"
                      ? "border-[var(--amber)]/60 text-[var(--amber)]"
                      : "border-[var(--line-strong)] text-[var(--fg-muted)]"
                  }`}
                >
                  {finding.severity}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-4 font-mono text-[12px] text-[var(--fg)]">{finding.cvss}</td>
              <td className="px-4 py-4">
                <span className="inline-flex whitespace-nowrap rounded-full border border-[var(--signal)]/50 px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--signal)]">
                  Blocked in CI
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const item = getWork(slug);
  if (!item) return {};
  return {
    title: item.documentTitle,
    description: item.description,
    alternates: { canonical: `/work/${item.slug}` },
    openGraph: { type: "article", url: "/work/" + slug, title: item.documentTitle, description: item.description },
    twitter: { card: "summary_large_image", title: item.documentTitle, description: item.description },
  };
}

export default async function WorkCasePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const item = getWork(slug);
  if (!item) notFound();

  const index = publishedWork.findIndex((entry) => entry.slug === item.slug);
  const previous = publishedWork[index - 1];
  const next = publishedWork[index + 1];

  const { main, sub } = splitTitle(item.title);
  const receipt = getEvidenceReceipt(item.slug);

  const meta = [
    { label: "Role", value: item.role },
    { label: "Scope", value: item.context },
    { label: "Stack", value: item.stack?.join(" · ") },
    { label: "Year", value: item.year },
  ].filter((entry): entry is { label: string; value: string } => Boolean(entry.value));

  return (
    <article className="work-case" data-case={item.slug}>
      <div className="portfolio-surface work-case-mast">
        <Contours />
        <div className="editorial-container">
          <Reveal y={8}>
            <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
              <Link
                href="/work"
                className="link-sweep inline-flex min-h-11 min-w-11 shrink-0 items-center text-[var(--fg-muted)] no-underline hover:text-[var(--fg)]"
              >
                Work
              </Link>
              <span aria-hidden className="shrink-0 text-[var(--line-strong)]">
                /
              </span>
              <span className="min-w-0 truncate">{item.documentTitle}</span>
            </p>
          </Reveal>

          <div className="work-case-hero">
            <header className="work-case-copy">
              <Reveal delay={60} y={10}>
                <div className="flex flex-wrap gap-2">
                  {item.badges.map((badge) => (
                    <Badge key={badge}>{badge}</Badge>
                  ))}
                </div>
              </Reveal>
              <h1 className="editorial-heading">
                {main}
                {sub ? <span className="editorial-subtitle">{sub}</span> : null}
              </h1>
              <Reveal delay={260} y={10}>
                <p className="mt-6 max-w-[58ch] text-pretty text-[length:var(--step-0)] leading-[var(--leading-body)] text-[var(--fg-muted)]">
                  {item.description}
                </p>
              </Reveal>
              {item.slug === "healthcare-portal-pentest-lab" ? (
                <section
                  id="sample-deliverable"
                  aria-labelledby="sample-deliverable-title"
                  className="mt-6 max-w-[58ch] scroll-mt-24 rounded-lg border border-[var(--line)] bg-white/80 p-4"
                >
                  <h2 id="sample-deliverable-title" className="text-lg font-semibold text-[var(--fg)]">
                    Sample deliverable
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                    Public summary of a 16-page report from an authorised NetworkWalks training lab. Includes the
                    original severity ratings and recommended fixes. Lab reproduction details are omitted.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-5">
                    <a
                      className="link-sweep inline-flex min-h-11 items-center text-sm underline"
                      href="/samples/healthcare-pentest-public-summary.pdf"
                    >
                      Read public report summary (PDF)
                    </a>
                    <a
                      className="link-sweep inline-flex min-h-11 items-center text-sm underline"
                      href="#recommendations"
                    >
                      Read recommendations
                    </a>
                  </div>
                </section>
              ) : null}
              {item.writeupHref && (
                <Link className="inline-flex min-h-11 items-center text-sm underline" href={item.writeupHref}>
                  Read the write-up
                </Link>
              )}
              {item.outcome ? (
                <Reveal delay={320} y={10}>
                  <p className="mt-5 flex max-w-[58ch] items-start gap-2.5 border-t border-[var(--line)] pt-4 text-[13px] leading-relaxed text-[var(--fg)]">
                    <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--signal)]" />
                    {item.outcome}
                  </p>
                </Reveal>
              ) : null}
            </header>

            <Reveal delay={220} y={12} className="min-w-0">
              <div className="work-case-dossier">
                <div className="work-board-cap">
                  <span>Project brief</span>
                  <span>{item.year}</span>
                </div>
                <dl className="work-case-meta">
                  {meta.map((entry) => (
                    <div key={entry.label} className="min-w-0">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                        {entry.label}
                      </dt>
                      <dd className="mt-1.5 break-words text-[12.5px] leading-[var(--leading-snug)] text-[var(--fg-muted)]">
                        {entry.value}
                      </dd>
                    </div>
                  ))}
                  {item.link ? (
                    <div className="col-span-2 border-t border-[var(--line)] pt-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                        {item.slug === "careeros" ? "Live demo" : "Live lab"}
                      </dt>
                      <dd className="mt-1.5 min-w-0">
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noreferrer"
                          className="link-sweep inline-flex min-h-11 max-w-full items-center gap-1.5 break-all font-mono text-[12px] text-[var(--fg)] no-underline hover:text-[var(--signal)]"
                        >
                          {new URL(item.link).host}
                          <span aria-hidden className="shrink-0">
                            ↗
                          </span>
                        </a>
                      </dd>
                    </div>
                  ) : null}
                  {item.repo ? (
                    <div className="col-span-2 border-t border-[var(--line)] pt-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                        Repository
                      </dt>
                      <dd className="mt-1.5 min-w-0">
                        <a
                          href={item.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="link-sweep inline-flex min-h-11 max-w-full items-center gap-1.5 break-all font-mono text-[12px] text-[var(--fg)] no-underline hover:text-[var(--signal)]"
                        >
                          {new URL(item.repo).hostname}/
                          {new URL(item.repo).pathname.split("/").filter(Boolean).slice(0, 2).join("/")}
                          <span aria-hidden className="shrink-0">
                            ↗
                          </span>
                        </a>
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
      <div className="editorial-container">
        <Reveal delay={160} y={14}>
          <div className="work-case-exhibit">
            <div className="work-board-cap">
              <span>Figure 01 / Project map</span>
              <span aria-hidden>⟷</span>
            </div>
            <div className="case-figure work-case-canvas">
              <CaseFigure slug={item.slug} />
            </div>
          </div>
        </Reveal>

        {/* ── Two-column reading layout: sticky TOC + body (section 5.3) ──── */}
        <div className="work-case-reading">
          <aside className="work-case-toc min-w-0 self-start min-[1100px]:sticky min-[1100px]:top-28">
            <CaseToc sections={item.sections.map((section) => ({ id: section.id, heading: section.heading }))} />
            <details className="work-case-toc-mobile">
              <summary>On this page</summary>
              <ol>
                {item.sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>{section.heading}</a>
                  </li>
                ))}
              </ol>
            </details>
          </aside>

          <div className="min-w-0">
            {item.scope ? (
              <Reveal delay={120} y={10}>
                <aside className="panel-quiet border-l-2 border-l-[var(--amber)] p-5 sm:p-6">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--amber)]">
                    {item.context === "Training lab" ? "Scope and authorization" : "Scope"}
                  </p>
                  <p className="mt-3 text-pretty text-[13.5px] leading-[var(--leading-body)] text-[var(--fg-muted)]">
                    {item.scope}
                  </p>
                </aside>
              </Reveal>
            ) : null}

            {receipt ? <EvidenceReceipt receipt={receipt} /> : null}

            {item.slug === "llm-agent-security-lab" ? (
              <Reveal delay={180} y={10}>
                <LiveLabCard />
              </Reveal>
            ) : null}

            <Reveal as="div" delay={220} y={0} className="work-case-chapters">
              {item.sections.map((section, i) => {
                const findings =
                  item.slug === "llm-agent-security-lab" && section.id === "findings-and-controls"
                    ? parseFindings(section.paragraphs)
                    : null;
                return (
                  <section key={section.id} id={section.id} className="work-case-chapter scroll-mt-32">
                    <div className="flex items-center gap-3">
                      <span aria-hidden className="font-mono text-[10.5px] tracking-[0.14em] text-[var(--signal)]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span aria-hidden className="h-px flex-1 bg-[var(--line)]" />
                    </div>
                    <h2 className="mt-3 text-[length:var(--step-2)] font-medium leading-[var(--leading-snug)] tracking-[-0.02em]">
                      {section.heading}
                    </h2>
                    {findings ? (
                      <FindingsTable findings={findings} />
                    ) : (
                      <div className="mt-4 flex flex-col gap-4">
                        {section.paragraphs.map((paragraph) => (
                          <p
                            key={paragraph}
                            className="text-pretty text-[length:var(--step-0)] leading-[var(--leading-body)] text-[var(--fg-muted)]"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </Reveal>

            {/* ── Prev / next case-study cards at the end of the body ───────── */}
            <Reveal delay={60} y={12}>
              <nav
                aria-label="More case studies"
                className="mt-16 grid gap-4 border-t border-[var(--line)] pt-8 sm:grid-cols-2"
              >
                {previous ? (
                  <Link href={`/work/${previous.slug}`} className="group panel px-5 py-4 no-underline">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                      Previous
                    </span>
                    <span className="mt-2 flex items-start justify-between gap-3 text-[13.5px] font-medium leading-snug text-[var(--fg)] transition-colors duration-[var(--dur-1)] group-hover:text-[var(--signal)]">
                      {previous.title}
                      <span aria-hidden className="arrow-shift shrink-0">
                        ←
                      </span>
                    </span>
                  </Link>
                ) : (
                  <span aria-hidden className="hidden sm:block" />
                )}
                {next ? (
                  <Link
                    href={`/work/${next.slug}`}
                    className={`group panel px-5 py-4 no-underline ${previous ? "" : "sm:col-span-2"}`}
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                      Next
                    </span>
                    <span className="mt-2 flex items-start justify-between gap-3 text-[13.5px] font-medium leading-snug text-[var(--fg)] transition-colors duration-[var(--dur-1)] group-hover:text-[var(--signal)]">
                      {next.title}
                      <span aria-hidden className="arrow-shift shrink-0">
                        →
                      </span>
                    </span>
                  </Link>
                ) : null}
              </nav>
            </Reveal>
          </div>
        </div>
      </div>
    </article>
  );
}
