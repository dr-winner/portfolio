"use client";

import { useRef, useState, type KeyboardEvent } from "react";

const stages = [
  { key: "request", label: "Request" },
  { key: "policy", label: "Policy" },
  { key: "evidence", label: "Evidence" },
] as const;

export function TrustDiagram() {
  const [stage, setStage] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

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
    setStage(next);
    tabs.current[next]?.focus();
  }

  return (
    <div
      className="console"
      data-stage={stage}
      aria-label="Interactive trust-boundary diagram"
    >
      <div className="console-bar">
        <span className="mono">Field note / AI agent security</span>
        <span className="mono signal">Simulation</span>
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
            <path d="M222 73h116" stroke="#192855" strokeWidth="15" />
            <text x="280" y="78" textAnchor="middle" fill="#bdcdff" fontSize="12" letterSpacing=".8">
              TRUST BOUNDARY
            </text>
            <g fill="none" stroke="#b0c1ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M164 158h47m-7-6 7 6-7 6" />
              <path d="M349 158h47m-7-6 7 6-7 6" />
            </g>
          </g>
          {[
            { label: "AI agent", detail: "Refund request", x: 96, icon: "M-13-9h26v16H0l-7 5V7h-6z M-7-3h14M-7 2h9" },
            { label: "Policy gate", detail: "Access denied", x: 280, icon: "M0-14 12-9v9c0 7-5 11-12 14C-7 11-12 7-12 0v-9z M-4-2l8 8m0-8-8 8" },
            { label: "Audit log", detail: "Decision recorded", x: 464, icon: "M-9-14H3l6 6v22H-9z M3-14v6h6M-4-1h8m-8 6h8" },
          ].map(({ label, detail, x, icon }, index) => (
            <g key={label} transform={`translate(${x} 158)`} className="trust-node" data-active={stage === index}>
              <rect className="trust-node-card" x="-72" y="-52" width="144" height="104" rx="8" fill="url(#trust-card)" />
              <path className="trust-node-icon" d={icon} transform="translate(0 -24)" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              <text y="15" textAnchor="middle" fill="#f0f4ff" fontSize="17" fontWeight="650">{label}</text>
              <text y="35" textAnchor="middle" fill="#c6d3fb" fontSize="13">{detail}</text>
            </g>
          ))}
        </svg>
        <figcaption className="mono chart-caption">
          Follow the security decision
        </figcaption>
        <span id="step-count" className="mono chart-count">
          {String(stage + 1).padStart(2, "0")} / 03
        </span>
      </figure>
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
            onClick={() => setStage(index)}
            onKeyDown={(event) => moveTab(event, index)}
          >
            {String(index + 1).padStart(2, "0")} {label}
          </button>
        ))}
      </div>
      <div
        className="state"
        role="tabpanel"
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
        tabIndex={0}
        id="stage-policy"
        aria-labelledby="tab-policy"
        hidden={stage !== 1}
      >
        <h2>The server makes the decision.</h2>
        <p>
          It checks the caller’s current role, account scope, and approval. In
          this example, the caller is not allowed to issue a refund.
        </p>
      </div>
      <div
        className="state"
        role="tabpanel"
        tabIndex={0}
        id="stage-evidence"
        aria-labelledby="tab-evidence"
        hidden={stage !== 2}
      >
        <h2>The record shows what happened.</h2>
        <p>
          The synthetic decision log shows the request was denied and no refund
          ran. A separate allowed case checks that the policy still permits
          legitimate work.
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
