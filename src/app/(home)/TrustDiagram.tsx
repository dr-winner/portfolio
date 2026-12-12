"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

const stages = [
  {
    key: "request", label: "Request", result: "Request proposed",
    title: "The agent requests a refund.",
    text: "A support assistant sends a refund request to the server for approval.",
  },
  {
    key: "policy", label: "Policy", result: "Refund blocked",
    title: "The server blocks the refund.",
    text: "The policy gate checks the caller’s permissions and finds the required approval is missing.",
  },
  {
    key: "evidence", label: "Evidence", result: "Denial logged",
    title: "The audit log records the denial.",
    text: "The team can review the decision in the log. No money changed hands.",
  },
] as const;

export function TrustDiagram() {
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState<"auto" | "manual" | "paused">("auto");
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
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
    setStage(0);
    setAnnouncement("Step one: the AI agent proposes a refund.");
    setMode("manual");
  }

  function pauseOnStageFocus() {
    setMode("paused");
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
        <svg viewBox="0 0 560 328" aria-hidden="true" focusable="false">
          <defs>
            <pattern id="trust-grid" width="56" height="28" patternUnits="userSpaceOnUse">
              <path d="M0 14 28 0l28 14-28 14Z" fill="none" stroke="#9bbaff" strokeOpacity=".14" />
            </pattern>
            <linearGradient id="trust-side">
              <stop stopColor="#18368e" />
              <stop offset=".48" stopColor="#386af2" />
              <stop offset=".51" stopColor="#173dba" />
              <stop offset="1" stopColor="#0d216b" />
            </linearGradient>
            <linearGradient id="trust-face" x2=".8" y2="1">
              <stop stopColor="#639fff" />
              <stop offset=".5" stopColor="#2951d9" />
              <stop offset="1" stopColor="#13297b" />
            </linearGradient>
            <linearGradient id="trust-active" x2=".8" y2="1">
              <stop stopColor="var(--stage-color)" />
              <stop offset="1" stopColor="var(--stage-color)" stopOpacity=".13" />
            </linearGradient>
            <path id="trust-plate" d="M-113 -4 -9 -56Q0 -61 9 -56L113 -4Q121 0 113 4L9 56Q0 61 -9 56L-113 4Q-121 0 -113 -4Z" />
          </defs>
          <rect width="560" height="328" fill="url(#trust-grid)" />
          <g fill="none" stroke="#93b6ff" strokeOpacity=".58" strokeDasharray="3 5">
            <use href="#trust-plate" transform="translate(280 232) scale(1.27)" />
            <path d="M163 78v152m234-152v152M280 15v288" />
          </g>
          {[
            { label: "Audit log", x: 24, y: 228, index: 2, icon: "M-16-21h22l10 10v32h-32zM5-21v12h11M-8 0H8M-8 9H5" },
            { label: "Policy gate", x: 536, y: 153, index: 1, icon: "M0-25 21-17v15Q21 14 0 25-21 14-21-2v-15zM-8-1l6 6 11-11" },
            { label: "AI agent", x: 24, y: 78, index: 0, icon: "M-18-18h36v36h-36zM-8-8H8V8H-8zM-9-26v8m9-8v8m9-8v8M-9 18v8m9-8v8m9-8v8M-26-9h8m-8 9h8m-8 9h8M18-9h8m-8 9h8m-8 9h8" },
          ].map(({ label, x, y, index, icon }) => (
            <g key={label} transform={`translate(280 ${y})`} className="trust-layer" data-active={stage === index}>
              <path d="M-117 0v13q0 2 4 4L-9 69q9 5 18 0l104-52q4-2 4-4V0Z" fill="url(#trust-side)" stroke="#81a9ff" />
              <use href="#trust-plate" fill="url(#trust-face)" stroke="#b6d4ff" strokeWidth="1.5" />
              <use href="#trust-plate" className="layer-highlight" fill="url(#trust-active)" stroke="currentColor" strokeWidth="2" />
              <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <use href="#trust-plate" transform="scale(.87)" strokeDasharray="2 5" opacity=".75" />
                <path className="layer-icon" transform={`matrix(1 .5 -1 .5 0 ${index === 0 ? 0 : 17})`} d={icon} strokeWidth="2.6" />
                <path d="M-101 14l4 2m5 2.5 4 2m5 2.5 4 2M67 31l32-16" strokeWidth="2.6" />
                <path d={index === 1 ? "M117 0h22l20 20h97" : "M-117 0h-22l-20 20h-97"} />
              </g>
              <circle cx={index === 1 ? 117 : -117} r="4" fill="currentColor" />
              <text x={x - 280} y="9" textAnchor={index === 1 ? "end" : "start"} fill="currentColor" fontWeight="550" fontSize="18">{label}</text>
            </g>
          ))}
        </svg>
        <figcaption className="mono chart-caption">{stages[stage].result}</figcaption>
        <span className="mono chart-count">0{stage + 1} / 03</span>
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
      <div className="stage-panels">
        {stages.map(({ key, title, text }, index) => (
          <div
            key={key}
            className="state"
            role="tabpanel"
            onFocus={pauseOnStageFocus}
            tabIndex={0}
            id={`stage-${key}`}
            aria-labelledby={`tab-${key}`}
            inert={stage !== index}
          >
            <strong>{title}</strong>
            <p>{text}</p>
          </div>
        ))}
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
