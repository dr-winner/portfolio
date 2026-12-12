import { Contours } from "@/components/site/Contours";
import { pageMetadata } from "@/lib/page-metadata";
import { WorkIndex } from "@/components/site/WorkIndex";
import { work } from "@/content/work";
import "./work-showcase.css";

export const metadata = pageMetadata(
  "work",
  "Security case studies, authorised training labs and software projects by Richard Winner Duvor. Review the scope, results and recommended fixes.",
);

export default function WorkPage() {
  const records = [
    { kind: "case-study", label: "Case studies" },
    { kind: "lab", label: "Training labs" },
    { kind: "archive", label: "Earlier builds" },
  ] as const;

  return (
    <div className="work-showcase">
      <header className="work-atlas portfolio-surface" data-enter="">
        <Contours />
        <div className="editorial-container work-atlas-grid">
          <div className="work-atlas-intro">
            <p className="work-kicker">Portfolio / Work index</p>
            <h1>
              Security work, <em>in practice.</em>
            </h1>
            <p>
              Case studies, authorized training labs, and earlier builds. See where the work happened, what was in
              scope, and what each project produced.
            </p>
            <a href="#work-index" className="work-jump">
              Browse the work <span aria-hidden>↘</span>
            </a>
          </div>
          <div className="work-atlas-board">
            <div className="work-board-cap">
              <span>Portfolio at a glance</span>
              <span aria-hidden>✧</span>
            </div>
            <svg className="work-atlas-map" viewBox="0 0 440 230" fill="none" aria-hidden="true">
              <path
                d="M15 130H88L142 58h140l53 73h90M15 145h107l48 40h103l39-40h113"
                stroke="currentColor"
                strokeWidth="1.25"
              />
              <path
                d="M30 139H410M216 14v197M80 31h270v164H80z"
                stroke="currentColor"
                strokeDasharray="4 6"
                opacity=".38"
              />
              <circle cx="216" cy="126" r="88" stroke="currentColor" opacity=".27" />
              <circle cx="216" cy="126" r="61" stroke="currentColor" opacity=".5" />
              <rect x="178" y="102" width="77" height="48" rx="9" stroke="currentColor" />
              <path
                d="m203 125 8 8 17-18"
                stroke="#e0e7ff"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <g fill="#dce7ff">
                <circle className="work-atlas-beacon" cx="142" cy="58" r="5" />
                <circle cx="273" cy="185" r="4" />
                <circle cx="335" cy="131" r="4" />
              </g>
            </svg>
            <dl className="work-atlas-counts">
              {records.map(({ kind, label }) => (
                <div key={kind}>
                  <dt>{label}</dt>
                  <dd>{String(work.filter((item) => item.kind === kind).length).padStart(2, "0")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>
      <div className="editorial-container work-index-body" id="work-index">
        <WorkIndex />
      </div>
    </div>
  );
}
