"use client";

import { Contours } from "@/components/site/Contours";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cvDownloadName, cvHref } from "@/content/site";

const evidence = [
  {
    key: "brief",
    title: "Product brief",
    label: "01 / INTENT",
    body: "Support agents should be able to draft refunds faster. A customer can ask for one, but asking is not approval to issue it.",
  },
  {
    key: "policy",
    title: "Policy review",
    label: "02 / AUTHORITY",
    body: "Drafting and issuing are separate permissions. The server, not the assistant, must check whether this caller can issue a refund for this account.",
  },
  {
    key: "checks",
    title: "Release checks",
    label: "03 / PROOF",
    body: "Drafting passed. Current permission, approval, and repeat-submission checks for money movement have not passed review. They are release gates, not optional follow-ups.",
  },
] as const;

const verdicts = {
  hold: {
    number: "01",
    choice: "Hold the release",
    summary: "Wait until the full workflow is verified.",
    verdict: "HOLD",
    tint: "hold",
    speed: "Delayed",
    exposure: "No new access",
    impact:
      "Support keeps its current workflow. Nobody gets a faster draft today.",
    next: "Require the final authorization and approval checks before releasing any part of the feature.",
  },
  draft: {
    number: "02",
    choice: "Ship draft-only",
    summary: "Give support the draft, not the power to send money.",
    verdict: "SCOPED RELEASE",
    tint: "draft",
    speed: "Drafts ship",
    exposure: "Money movement off",
    impact:
      "Support gets a faster draft. The existing approval and refund flow remains in charge.",
    next: "Keep issuing disabled on the server. Release that capability only after allowed, denied, and repeat-submission checks pass.",
  },
  full: {
    number: "03",
    choice: "Ship the whole feature",
    summary: "Enable money movement with the draft workflow.",
    verdict: "RELEASE REJECTED",
    tint: "full",
    speed: "Not cleared",
    exposure: "Unverified authority",
    impact:
      "The product gains speed on paper, but the release has not shown that only the right staff can issue refunds.",
    next: "Separate the draft from the money movement and have the server verify role, account scope, and approval before shipping.",
  },
} as const;

type VerdictKey = keyof typeof verdicts;
type Stage = "brief" | "evidence" | "verdict";
const verdictKeys = Object.keys(verdicts) as VerdictKey[];

function readVerdict(value: string | null): VerdictKey | null {
  return value && Object.hasOwn(verdicts, value) ? (value as VerdictKey) : null;
}

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
    >
      <path
        d="M2.5 8h10m-4-4 4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Circuit() {
  return (
    <svg
      className="release-circuit"
      viewBox="0 0 530 450"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="release-grid"
          width="23"
          height="23"
          patternUnits="userSpaceOnUse"
        >
          <path d="M23 0H0v23" stroke="#a4b5ff" strokeOpacity=".12" />
        </pattern>
        <linearGradient id="release-wire">
          <stop stopColor="#7590ff" stopOpacity=".12" />
          <stop offset=".53" stopColor="#3151ba" />
          <stop offset="1" stopColor="#7590ff" stopOpacity=".12" />
        </linearGradient>
        <radialGradient id="release-halo">
          <stop stopColor="#364cff" stopOpacity=".24" />
          <stop offset="1" stopColor="#2638db" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 0h530v450H0z" fill="url(#release-grid)" />
      <ellipse cx="270" cy="205" rx="240" ry="220" fill="url(#release-halo)" />
      <path
        d="M30 212h470M265 26v383"
        stroke="#859aff"
        strokeOpacity=".38"
        strokeDasharray="3 7"
      />
      <g className="release-forms" stroke="url(#release-wire)">
        <path d="m265 83 180 94-180 96-180-96 180-94Z" strokeWidth="1.1" />
        <path d="m265 104 180 94-180 96-180-96 180-94Z" opacity=".55" />
        <path d="m265 125 180 94-180 96-180-96 180-94Z" opacity=".48" />
        <path d="m265 146 180 94-180 96-180-96 180-94Z" opacity=".48" />
        <path d="m265 167 180 94-180 96-180-96 180-94Z" strokeWidth="1.2" />
        <path
          d="M85 177v84m360-84v84m-180 12v84m0-274v84"
          strokeOpacity=".65"
        />
        <path d="m142 178 123-66 124 66-124 65-123-65Z" strokeDasharray="3 4" />
      </g>
      <path
        d="M35 90h56l61 43m343 87h-43m-417 98h91l69-42m301 66h-70l-48-26"
        stroke="#8fa7ff"
        strokeOpacity=".48"
      />
      <g className="release-route" stroke="currentColor">
        <path
          d="m152 133 113 78 114 105"
          strokeWidth="2"
          strokeDasharray="4 6"
        />
        <circle cx="152" cy="133" r="5" fill="#161e61" strokeWidth="2" />
        <circle cx="265" cy="211" r="15" strokeOpacity=".45" />
        <circle cx="265" cy="211" r="7" fill="currentColor" />
        <circle cx="379" cy="316" r="5" fill="#161e61" strokeWidth="2" />
      </g>
      <text
        x="34"
        y="78"
        fill="#183693"
        fontFamily="monospace"
        fontSize="10"
        letterSpacing="1.3"
      >
        01 REQUEST
      </text>
      <text
        x="40"
        y="335"
        fill="#183693"
        fontFamily="monospace"
        fontSize="10"
        letterSpacing="1.3"
      >
        02 POLICY
      </text>
      <text
        x="429"
        y="359"
        fill="#183693"
        fontFamily="monospace"
        fontSize="10"
        letterSpacing="1.3"
      >
        03 VERDICT
      </text>
    </svg>
  );
}

export function ReleaseRoom() {
  const [stage, setStage] = useState<Stage>("brief");
  const [selected, setSelected] = useState<VerdictKey | null>(null);
  const [file, setFile] = useState(0);
  const [shareUrl, setShareUrl] = useState("");
  const [shareStatus, setShareStatus] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);
  const current = selected ? verdicts[selected] : null;

  useEffect(() => {
    function syncUrl() {
      const fromUrl = readVerdict(
        new URLSearchParams(window.location.search).get("verdict"),
      );
      setSelected(fromUrl);
      setStage(fromUrl ? "verdict" : "brief");
      setShareUrl("");
      setShareStatus("");
    }
    syncUrl();
    window.addEventListener("popstate", syncUrl);
    return () => window.removeEventListener("popstate", syncUrl);
  }, []);

  useEffect(() => {
    if (shouldFocus.current) {
      headingRef.current?.focus();
      shouldFocus.current = false;
    }
  }, [stage]);

  function changeStage(next: Stage) {
    const url = new URL(window.location.href);
    if (next === "verdict" && selected) url.searchParams.set("verdict", selected);
    else url.searchParams.delete("verdict");
    window.history.replaceState(window.history.state, "", url);
    shouldFocus.current = true;
    setStage(next);
    setShareUrl("");
    setShareStatus("");
  }

  function reset() {
    setSelected(null);
    setFile(0);
    changeStage("brief");
  }

  async function copyVerdict() {
    if (!selected) return;
    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set("verdict", selected);
    url.hash = "release-room";
    setShareUrl(url.href);
    try {
      await navigator.clipboard.writeText(url.href);
      setShareStatus("Verdict link copied.");
    } catch {
      setShareStatus("Copy the link from the field below.");
    }
  }

  const stageNumber =
    stage === "brief" ? "01" : stage === "evidence" ? "02" : "03";

  return (
    <section
      id="release-room"
      className="release-room portfolio-surface" data-enter=""
      aria-labelledby="release-title"
      data-scene={stage}
      data-verdict={stage === "verdict" ? current?.tint : undefined}
    >
      <Contours />
      <div className="editorial-container release-inner">
        <div className="release-top">
          <span>
            <i aria-hidden="true" /> RW / PRODUCT SECURITY
          </span>
          <span>FIELD FILE / 001</span>
        </div>
        <div className="release-layout">
          <div className="release-lead">
            <p className="release-kicker">
              Richard Winner Duvor
            </p>
            <h1 id="release-title">
              The 17:42 <em>release.</em>
            </h1>
            <p className="release-intro">
              A refund assistant is ready to ship. The demo worked. The team
              still hasn’t proved who can move money.
            </p>
            <p className="release-attribution">
              An interactive product-security review. Fictional data, no timer,
              no real actions.
            </p>
            <div className="release-skip">
              <Link href="/#work">
                Back to selected work <span aria-hidden="true">←</span>
              </Link>
              <a href={cvHref} download={cvDownloadName}>
                Download CV
              </a>
            </div>
          </div>
          <div className="release-stage">
            <Circuit />
            <div className="release-deck">
              <div className="release-deck-bar">
                <span>TK–409 / REFUND ASSISTANT</span>
                <span>{stageNumber} / 03</span>
              </div>
              <div key={stage} className="release-scene">
                {stage === "brief" && (
                  <>
                    <p className="release-scene-key">01 / The handoff</p>
                    <h2 ref={headingRef} tabIndex={-1}>
                      Would you ship it?
                    </h2>
                    <p>
                      Product wants to help the support queue today. The demo
                      moves from suggestion to refund in one flow. You own the
                      release decision.
                    </p>
                    <button
                      type="button"
                      className="release-action"
                      onClick={() => changeStage("evidence")}
                    >
                      Open the review <Arrow />
                    </button>
                  </>
                )}
                {stage === "evidence" && (
                  <>
                    <p className="release-scene-key">
                      02 / Review the evidence
                    </p>
                    <h2 ref={headingRef} tabIndex={-1}>
                      What gets to ship?
                    </h2>
                    <div className="release-files" aria-label="Evidence files">
                      {evidence.map((item, i) => (
                        <button
                          key={item.key}
                          type="button"
                          aria-pressed={file === i}
                          aria-controls="release-file"
                          onClick={() => setFile(i)}
                        >
                          {item.title}
                        </button>
                      ))}
                    </div>
                    <div
                      id="release-file"
                      className="release-evidence"
                      aria-live="polite"
                    >
                      <span>{evidence[file].label}</span>
                      <p>{evidence[file].body}</p>
                    </div>
                    <fieldset className="release-decisions">
                      <legend>Your release call</legend>
                      {verdictKeys.map((k) => (
                        <label key={k} className="release-decision">
                          <input
                            type="radio"
                            name="release-decision"
                            checked={selected === k}
                            onChange={() => setSelected(k)}
                          />
                          <span>
                            <strong>{verdicts[k].choice}</strong>
                            <small>{verdicts[k].summary}</small>
                          </span>
                        </label>
                      ))}
                    </fieldset>
                    <div className="release-controls">
                      <button
                        className="release-action"
                        type="button"
                        disabled={!selected}
                        onClick={() => changeStage("verdict")}
                      >
                        Record decision <Arrow />
                      </button>
                      <button
                        className="release-quiet"
                        type="button"
                        onClick={reset}
                      >
                        Start over
                      </button>
                    </div>
                  </>
                )}
                {stage === "verdict" && current && (
                  <>
                    <p className="release-scene-key">03 / Decision receipt</p>
                    <h2 ref={headingRef} tabIndex={-1}>
                      {current.verdict}
                    </h2>
                    <dl className="release-metrics">
                      <div>
                        <dt>Delivery</dt>
                        <dd>{current.speed}</dd>
                      </div>
                      <div>
                        <dt>Exposure</dt>
                        <dd>{current.exposure}</dd>
                      </div>
                    </dl>
                    <p>{current.impact}</p>
                    <p className="release-next">
                      <strong>Next engineering step</strong>
                      {current.next}
                    </p>
                    <p className="release-author">
                      <strong>Richard’s call:</strong> Ship draft-only. Don’t
                      make the team choose between launching everything and
                      launching nothing.
                    </p>
                    <div className="release-controls">
                      <button
                        type="button"
                        className="release-action"
                        onClick={copyVerdict}
                      >
                        Copy verdict link <Arrow />
                      </button>
                      <button
                        type="button"
                        className="release-quiet"
                        onClick={() => changeStage("evidence")}
                      >
                        Try another call
                      </button>
                    </div>
                    <p className="release-announcement" role="status">
                      {shareStatus}
                    </p>
                    {shareUrl && (
                      <input
                        className="release-share"
                        aria-label="Shareable verdict link"
                        readOnly
                        value={shareUrl}
                        onFocus={(event) => event.currentTarget.select()}
                      />
                    )}
                    <Link
                      className="release-case"
                      href="/work/llm-agent-security-lab"
                    >
                      Read the underlying case study <Arrow />
                    </Link>
                  </>
                )}
                <noscript>
                  <p className="release-noscript">
                    JavaScript is needed to try the release decision.{" "}
                    <Link href="/work/llm-agent-security-lab">
                      Read the case study
                    </Link>{" "}
                    instead.
                  </p>
                </noscript>
              </div>
            </div>
          </div>
        </div>
        <div className="release-bottom">
          <span>01 / BRIEF</span>
          <span>02 / EVIDENCE</span>
          <span>03 / VERDICT</span>
          <span>APPSEC · WEB / API / AI</span>
        </div>
      </div>
    </section>
  );
}
