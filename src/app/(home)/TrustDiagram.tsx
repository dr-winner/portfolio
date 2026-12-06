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
        <span className="mono">Field note 01 / AI agents</span>
        <span className="mono signal">Illustrative</span>
      </div>
      <figure className="blueprint">
        <svg viewBox="0 0 560 354" aria-hidden="true" focusable="false">
          <defs>
            <pattern
              id="grid"
              width="26"
              height="26"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M26 0H0v26"
                fill="none"
                stroke="#b6c4ff"
                strokeOpacity=".17"
              />
            </pattern>
            <radialGradient id="core">
              <stop stopColor="#acc5ff" />
              <stop offset=".28" stopColor="#6482ff" />
              <stop offset="1" stopColor="#182475" />
            </radialGradient>
            <linearGradient id="wire">
              <stop stopColor="#556add" />
              <stop offset=".51" stopColor="#e3eaff" />
              <stop offset="1" stopColor="#8295ee" />
            </linearGradient>
          </defs>
          <path d="M0 0h560v354H0z" fill="url(#grid)" />
          <g stroke="#b6c4ff" strokeOpacity=".3">
            <path d="M34 177h492M280 28v298" strokeDasharray="3 6" />
            <path d="M34 36h17m-17 0v17m492-17h-17m17 0v17M34 318h17m-17 0v-17m492 17h-17m17 0v-17" />
          </g>
          <g fill="none" stroke="url(#wire)">
            <circle
              cx="280"
              cy="177"
              r="115"
              strokeOpacity=".44"
              strokeDasharray="1 5"
            />
            <circle cx="280" cy="177" r="91" strokeOpacity=".54" />
            <circle
              cx="280"
              cy="177"
              r="67"
              fill="url(#core)"
              strokeOpacity=".6"
            />
            <path d="M213 177h134m-67-67v134" opacity=".53" />
            <g className="diagram-orbit">
              <ellipse
                cx="280"
                cy="177"
                rx="157"
                ry="43"
                transform="rotate(-22 280 177)"
                strokeOpacity=".95"
              />
              <ellipse
                cx="280"
                cy="177"
                rx="156"
                ry="56"
                transform="rotate(24 280 177)"
                strokeOpacity=".58"
              />
              <ellipse
                cx="280"
                cy="177"
                rx="129"
                ry="39"
                transform="rotate(63 280 177)"
                strokeOpacity=".65"
              />
            </g>
            <path
              d="M145 118h-44l-28 26m340-26h42l26-27M413 235h43l26 26"
              strokeOpacity=".74"
            />
          </g>
          <circle
            cx="145"
            cy="118"
            r="6"
            fill="#dce6ff"
            className="diagram-node node-1"
          />
          <circle
            cx="413"
            cy="118"
            r="6"
            fill="#dce6ff"
            className="diagram-node node-2"
          />
          <circle
            cx="413"
            cy="235"
            r="6"
            fill="#dce6ff"
            className="diagram-node node-3"
          />
          <circle cx="280" cy="177" r="9" fill="#f4ffec" />
          <g fill="#dce6ff" font-family="monospace" font-size="13">
            <text x="58" y="164">
              01
            </text>
            <text x="478" y="81">
              02
            </text>
            <text x="478" y="285">
              03
            </text>
          </g>
        </svg>
        <figcaption className="mono chart-caption">
          Explore the trust boundary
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
