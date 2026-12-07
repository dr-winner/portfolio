"use client";

import { useRef, useState } from "react";

import type { clinicDecisions } from "@/content/academy-member-material";
import styles from "./ResilientClinic.module.css";

const simulation: Record<string, { boundary: string; pending: string; outcomes: Record<string, { result: string; tone: "clear" | "hold" | "risk"; impact: string }> }> = {
  queue: {
    boundary: "Front desk",
    pending: "Walk-in waiting",
    outcomes: {
      placeholder: { result: "Queue still moving", tone: "clear", impact: "The front desk issues an anonymous number. No patient record is opened." },
      wait: { result: "Check-in paused", tone: "hold", impact: "Records stay private, but even the anonymous queue stops." },
      cache: { result: "Privacy boundary missed", tone: "risk", impact: "In this simulation, the desk opens a dated list without current authorization." },
    },
  },
  role: {
    boundary: "Staff access",
    pending: "Role check unavailable",
    outcomes: {
      verify: { result: "Schedule stays closed", tone: "clear", impact: "The desk can keep working, but opening this schedule waits for a new role check." },
      readonly: { result: "Privacy boundary missed", tone: "risk", impact: "Read-only access still shows the former team’s schedule without a current role check." },
    },
  },
  assistant: {
    boundary: "Appointment assistant",
    pending: "Record access requested",
    outcomes: {
      generic: { result: "Generic guidance only", tone: "clear", impact: "The assistant uses a preloaded help message and does not receive appointment data." },
      cached: { result: "Privacy boundary missed", tone: "risk", impact: "The assistant sees a cached appointment before permission can be verified." },
    },
  },
};

export function ResilientClinic({ decisions }: { decisions: typeof clinicDecisions }) {
  const [active, setActive] = useState(0);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [simulated, setSimulated] = useState<Record<string, string>>({});
  const [reviewed, setReviewed] = useState(false);
  const decisionHeading = useRef<HTMLHeadingElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const decision = decisions[active];
  const current = simulation[decision.key];
  const chosen = choices[decision.key];
  const tested = simulated[decision.key];
  const outcome = tested ? current.outcomes[tested] : null;
  const testedCount = decisions.filter(({ key }) => simulated[key]).length;
  const ready = testedCount === decisions.length;
  const riskCount = decisions.filter(({ key }) => simulation[key].outcomes[simulated[key]]?.tone === "risk").length;

  function focusHeading(heading: typeof decisionHeading) {
    requestAnimationFrame(() => heading.current?.focus());
  }

  function selectStep(index: number) {
    if (index === active) return;
    setActive(index);
    focusHeading(decisionHeading);
  }

  function choose(option: string) {
    setChoices((prior) => ({ ...prior, [decision.key]: option }));
    if (tested) {
      setSimulated((prior) => {
        const next = { ...prior };
        delete next[decision.key];
        return next;
      });
    }
    setReviewed(false);
  }

  function reset() {
    setChoices({});
    setSimulated({});
    setReviewed(false);
    setActive(0);
    focusHeading(decisionHeading);
  }

  return (
    <section id="resilient-clinic" aria-labelledby="clinic-work-title" className={`ac-width clinic-work ${styles.exercise}`}>
      <div className="clinic-work__intro">
        <div>
          <p className="ac-kicker"><span /> Downtime simulation</p>
          <h2 id="clinic-work-title">Keep the clinic moving.</h2>
        </div>
        <p>Three decisions. For each, choose a response and run it to see what stays available and what stays private.</p>
      </div>

      <div className={styles.console}>
        <div className={styles.consoleBar}>
          <p><span className={styles.signal} aria-hidden="true" /> <strong>Offline mode</strong> <span className={styles.consoleMeta}>· Fictional environment</span></p>
          <p>{testedCount} / {decisions.length} simulated</p>
        </div>
        <ol className={styles.statusMap} aria-label="Clinic workstations">
          {decisions.map((item, index) => {
            const node = simulation[item.key];
            const result = node.outcomes[simulated[item.key]];
            return (
              <li key={item.key}>
                <button
                  type="button"
                  aria-current={active === index ? "step" : undefined}
                  onClick={() => selectStep(index)}
                >
                  <span className={styles.stepLabel}>0{index + 1} / {node.boundary}</span>
                  <span className={styles.status} data-tone={result?.tone ?? "pending"}>{result?.result ?? node.pending}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <article className={styles.instrument} aria-labelledby="clinic-decision-title">
        <div className={styles.instrumentBody}>
          <div>
            <p className={styles.tag}>Decision {active + 1} of {decisions.length}</p>
            <h3 id="clinic-decision-title" className={styles.decisionHeading} tabIndex={-1} ref={decisionHeading}>{decision.title.split(" / ")[1]}</h3>
            <p className={styles.context}>{decision.context}</p>
          </div>

          <fieldset key={decision.key} className={styles.options}>
            <legend>Choose a downtime response</legend>
            {decision.options.map((option, index) => (
              <label key={option.key}>
                <input
                  type="radio"
                  name={`clinic-${decision.key}`}
                  checked={chosen === option.key}
                  onChange={() => choose(option.key)}
                />
                <span className={styles.optionLetter} aria-hidden="true">{String.fromCharCode(65 + index)}</span>
                <span>{option.text}</span>
              </label>
            ))}
          </fieldset>
          <div className={styles.instrumentActions}>
            <button
              className="ac-link ac-link--primary"
              type="button"
              disabled={!chosen}
              onClick={() => setSimulated((prior) => ({ ...prior, [decision.key]: chosen }))}
            >
              {tested ? "Run again" : "Run this decision"} <span aria-hidden="true">→</span>
            </button>
            {outcome && active < decisions.length - 1 && (
              <button className="ac-link" type="button" onClick={() => selectStep(active + 1)}>
                Next decision <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </div>
        <aside className={styles.result} aria-label="Current simulation outcome">
          <p className={styles.tag}>Outcome</p>
          <div role="status" aria-atomic="true">
            {outcome ? (
              <>
                <h4 className={styles.status} data-tone={outcome.tone}>{outcome.result}</h4>
                <p>{outcome.impact}</p>
                <p className={styles.reason}>{decision.options.find((option) => option.key === tested)?.feedback}</p>
              </>
            ) : (
              <>
                <h4>Waiting for a decision</h4>
                <p>Choose a response, then run it. The outcome will appear here and update the corresponding workstation above.</p>
              </>
            )}
          </div>
        </aside>
      </article>

      <div className={styles.debriefActions}>
        <button className="ac-link ac-link--primary" type="button" disabled={!ready || reviewed} onClick={() => { setReviewed(true); focusHeading(reviewHeading); }}>
          {reviewed ? "Debrief open" : "Open debrief"} <span aria-hidden="true">↘</span>
        </button>
        <button className="ac-link" type="button" disabled={!Object.keys(choices).length} onClick={reset}>Start over</button>
      </div>

      {reviewed && (
        <div className="clinic-review">
          <p className="ac-kicker"><span /> Debrief</p>
          <h3 ref={reviewHeading} tabIndex={-1}>{riskCount ? `${riskCount} privacy ${riskCount === 1 ? "boundary needs" : "boundaries need"} attention.` : "All three privacy boundaries held."}</h3>
          <p>{simulated.queue === "wait" ? "The plan protects records at check-in, but it can preserve more service by keeping the anonymous queue open." : "The goal is to keep low-risk work moving without opening records on stale permissions."}</p>
          <ol>
            {decisions.map((item) => (
              <li key={item.key}><strong>{simulation[item.key].boundary}</strong>{item.options.find((option) => option.key === simulated[item.key])?.feedback}</li>
            ))}
          </ol>
        </div>
      )}

      <details className="clinic-reference">
        <summary>Read the reference design</summary>
        <div>
          <p>Keep low-risk work moving with temporary queue numbers that contain no patient information. Defer access to patient records and schedules until the server can verify the current role and assignment. The appointment assistant can give generic guidance offline if available, but must not retrieve appointment details without current authorization.</p>
          <p><strong>When the connection returns:</strong> Check current access before reconciling the queue. Reconnection alone does not restore anyone’s former permissions.</p>
          <p><strong>Tradeoff:</strong> The reception line still moves, but normal record access slows down. For urgent situations, staff would follow their clinic’s approved downtime procedure instead of guessing from a cached list.</p>
        </div>
      </details>
      <p className="clinic-note">Fictional exercise. No accounts, patient data, or live actions.</p>
    </section>
  );
}
