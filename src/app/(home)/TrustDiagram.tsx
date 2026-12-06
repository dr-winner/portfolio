"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

const stages = [
  { key: "request", label: "Request", result: "Request proposed" },
  { key: "policy", label: "Policy", result: "Refund blocked" },
  { key: "evidence", label: "Evidence", result: "Denial logged" },
] as const;

export function TrustDiagram() {
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState<"auto" | "manual" | "paused">("auto");
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [runs, setRuns] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const playing = inView && pageVisible &&
    (mode === "manual" || (mode === "auto" && !reducedMotion));

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function syncMotion() { setReducedMotion(motion.matches); }
    function syncVisibility() { setPageVisible(document.visibilityState === "visible"); }
    syncMotion();
    syncVisibility();
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);

    const element = root.current;
    const observer = typeof IntersectionObserver !== "undefined" && element
      ? new IntersectionObserver(([entry]) => {
          setInView(entry.isIntersecting && entry.intersectionRatio >= 0.3);
        }, { threshold: 0.3 })
      : null;
    if (observer && element) observer.observe(element);
    else setInView(true);

    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (stage === 2 && mode === "manual") {
        setMode("paused");
        return;
      }
      const next = (stage + 1) % stages.length;
      setStage(next);
      if (mode === "manual") {
        setAnnouncement(next === 1
          ? "Step two: the policy gate blocks the refund."
          : "Step three: the audit log records the denial. No refund ran.");
      }
    }, [2300, 2400, 3200][stage]);
    return () => window.clearTimeout(timer);
  }, [mode, playing, stage]);

  function toggleDemo() {
    if (playing || mode === "manual") {
      setMode("paused");
      setAnnouncement("Demo paused. Choose a stage or play it again.");
      return;
    }
    setRuns((count) => count + 1);
    setStage(0);
    setAnnouncement("Step one: the AI agent proposes a refund.");
    setMode("manual");
  }

  function pauseOnStageFocus() {
    if (mode === "auto") setMode("paused");
  }

  function selectStage(index: number) {
    setMode("paused");
    setAnnouncement("");
    setStage(index);
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    const count = stages.length;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (current + 1) % count;
        break;
      case "ArrowLeft":
        next = (current + count - 1) % count;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    selectStage(next);
    tabs.current[next]?.focus();
  }

  return (
    <div
      className="console"
      data-stage={stage}
      ref={root}
      data-playing={playing}
      role="region"
      aria-label="Interactive trust-boundary diagram"
    >
      <div className="console-bar">
        <div className="trace-heading">
          <span className="mono signal">Simulation</span>
          <strong>AI agent security</strong>
        </div>
        <button className="trace-run" type="button" onClick={toggleDemo}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
            <path d={playing ? "M4 4h3v8H4zM9 4h3v8H9z" : "M5 3l8 5-8 5z"} fill="currentColor" />
          </svg>
          {playing ? "Pause demo" : stage === 2 ? "Replay demo" : "Play demo"}
        </button>
      </div>
      <figure className="blueprint">
        <svg viewBox="0 0 560 304" aria-hidden="true" focusable="false">
          <defs>
            <pattern id="trust-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0v24" fill="none" stroke="#93a8ff" strokeOpacity=".15" />
            </pattern>
            <linearGradient id="trust-card" x2="0" y2="1">
              <stop stopColor="#21366d" />
              <stop offset="1" stopColor="#121d43" />
            </linearGradient>
          </defs>
          <path d="M0 0h560v304H0z" fill="url(#trust-grid)" />
          <g fontFamily="monospace">
            <text x="24" y="34" fill="#d6e0ff" fontSize="13" letterSpacing="1.4">
              REFUND AUTHORIZATION
            </text>
            <rect x="191" y="73" width="178" height="167" rx="13" fill="#192855" fillOpacity=".58"
              stroke="#829bff" strokeOpacity=".85" strokeDasharray="5 5" />
            <rect className="trace-boundary" x="191" y="73" width="178" height="167" rx="13" pathLength="1" />
            <path d="M213 73h134" stroke="#192855" strokeWidth="16" />
            <text x="280" y="78" textAnchor="middle" fill="#bdcdff" fontSize="12" letterSpacing=".8">
              TRUST BOUNDARY
            </text>
            <g fill="none" stroke="#b0c1ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M164 158h47m-7-6 7 6-7 6" />
              <path d="M349 158h47m-7-6 7 6-7 6" strokeDasharray="3 4" />
            </g>
          </g>
          {[
            { label: "AI agent", detail: "Refund request", x: 96, icon: "M-13-9h26v16H0l-7 5V7h-6z M-7-3h14M-7 2h9" },
            { label: "Policy gate", detail: stage >= 1 ? "Access denied" : "Awaiting request", x: 280, icon: "M0-14 12-9v9c0 7-5 11-12 14C-7 11-12 7-12 0v-9z M-4-2l8 8m0-8-8 8" },
            { label: "Audit log", detail: stage === 2 ? "Denial recorded" : "Awaiting decision", x: 464, icon: "M-9-14H3l6 6v22H-9z M3-14v6h6M-4-1h8m-8 6h8" },
          ].map(({ label, detail, x, icon }, index) => (
            <g key={label} transform={`translate(${x} 158)`} className="trust-node" data-active={stage === index}>
              <rect className="trust-node-card" x="-72" y="-52" width="144" height="104" rx="8" fill="url(#trust-card)" />
              <path className="trust-node-icon" d={icon} transform="translate(0 -24)" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              <text y="15" textAnchor="middle" fill="#f0f4ff" fontSize="17" fontWeight="650">{label}</text>
              <text y="35" textAnchor="middle" fill="#c6d3fb" fontSize="13">{detail}</text>
            </g>
          ))}
          <g className="trace-event" key={`${stage}-${runs}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {stage === 0 && <path className="trace-packet" d="M54 220h84" pathLength="1" />}
            {stage === 1 && (
              <>
                <path className="trace-packet" d="M170 158h36" pathLength="1" />
                <path className="trace-stop" d="M207 148v20" />
                <path className="trace-stop" d="M258 222h44" />
              </>
            )}
            {stage === 2 && <path className="trace-packet" d="M354 158h38m-6-5 6 5-6 5" pathLength="1" />}
          </g>
        </svg>
        <figcaption className="mono chart-caption">
          {stages[stage].result}
        </figcaption>
        <span id="step-count" className="mono chart-count">
          {String(stage + 1).padStart(2, "0")} / 03
        </span>
      </figure>
      <div className="trace-progress" aria-hidden="true">
        {stages.map(({ key }, index) => (
          <span key={key} data-reached={index <= stage} />
        ))}
      </div>
      <p className="sr-only" role="status">{announcement}</p>
      <div className="tabs" role="tablist" aria-label="Trust stages">
        {stages.map(({ key, label }, index) => (
          <button
            key={key}
            type="button"
            className="mono"
            role="tab"
            id={`tab-${key}`}
            aria-controls={`stage-${key}`}
            aria-selected={stage === index}
            tabIndex={stage === index ? 0 : -1}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            onFocus={pauseOnStageFocus}
            onClick={() => selectStage(index)}
            onKeyDown={(event) => moveTab(event, index)}
          >
            {String(index + 1).padStart(2, "0")} {label}
          </button>
        ))}
      </div>
      <div
        className="state"
        role="tabpanel"
        onFocus={pauseOnStageFocus}
        tabIndex={0}
        id="stage-request"
        aria-labelledby="tab-request"
        hidden={stage !== 0}
      >
        <h2>The assistant proposes an action.</h2>
        <p>
          A fictional support assistant suggests issuing a refund. A suggestion
          is not permission to move money.
        </p>
      </div>
      <div
        className="state"
        role="tabpanel"
        onFocus={pauseOnStageFocus}
        tabIndex={0}
        id="stage-policy"
        aria-labelledby="tab-policy"
        hidden={stage !== 1}
      >
        <h2>The server makes the decision.</h2>
        <p>
          It checks the caller’s role, account scope, and approval. The policy
          blocks this request before any refund runs.
        </p>
      </div>
      <div
        className="state"
        role="tabpanel"
        onFocus={pauseOnStageFocus}
        tabIndex={0}
        id="stage-evidence"
        aria-labelledby="tab-evidence"
        hidden={stage !== 2}
      >
        <h2>The record shows what happened.</h2>
        <p>
          The audit log records the denial. Only the decision reaches the log;
          no refund is issued.
        </p>
      </div>
      <noscript>
        <p className="noscript">
          The server checks role, scope, and approval. This fictional request is
          denied and no refund runs.
        </p>
      </noscript>
    </div>
  );
}
