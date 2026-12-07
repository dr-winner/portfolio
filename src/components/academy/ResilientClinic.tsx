"use client";

import { useState } from "react";

import type { clinicDecisions } from "@/content/academy-member-material";

export function ResilientClinic({ decisions }: { decisions: typeof clinicDecisions }) {
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [reviewed, setReviewed] = useState(false);
  const complete = decisions.every(({ key }) => choices[key]);

  function choose(field: string, option: string) {
    setChoices((prior) => ({ ...prior, [field]: option }));
    setReviewed(false);
  }

  const chosenCount = Object.keys(choices).length;

  return (
    <section id="resilient-clinic" aria-labelledby="clinic-work-title" className="ac-width clinic-work">
      <div className="clinic-work__intro">
        <div>
          <p className="ac-kicker"><span /> Your response</p>
          <h2 id="clinic-work-title">Make the calls.</h2>
        </div>
        <p>Choose an action in each situation. Then compare your reasoning with the reference design.</p>
      </div>

      <div className="clinic-progress">
        <progress value={chosenCount} max={decisions.length} aria-label="Design decisions completed" />
        <span>{chosenCount} / {decisions.length} decisions made</span>
      </div>

      <div className="clinic-decisions">
        {decisions.map((decision, index) => (
          <fieldset key={decision.key} aria-describedby={`clinic-context-${decision.key}`} className="clinic-card" data-chosen={Boolean(choices[decision.key])}>
            <legend><span aria-hidden="true">0{index + 1}</span> {decision.title.split(" / ")[1]}</legend>
            <p id={`clinic-context-${decision.key}`}>{decision.context}</p>
            <div className="clinic-options">
              {decision.options.map((option) => (
                <label key={option.key}>
                  <input
                    type="radio"
                    name={`clinic-${decision.key}`}
                    value={option.key}
                    checked={choices[decision.key] === option.key}
                    onChange={() => choose(decision.key, option.key)}
                  />
                  <span>{option.text}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="ac-actions clinic-actions">
        <button type="button" disabled={!complete} onClick={() => setReviewed(true)} className="ac-link ac-link--primary">
          Review my decisions <span aria-hidden="true">↘</span>
        </button>
        <button type="button" onClick={() => { setChoices({}); setReviewed(false); }} className="ac-link">
          Start over
        </button>
      </div>

      <div aria-live="polite">
        {reviewed && (
          <div className="clinic-review">
            <p className="ac-kicker"><span /> Outcome</p>
            <h3>Your design review</h3>
            <ol>
              {decisions.map((decision) => (
                <li key={decision.key}><strong>{decision.title.split(" / ")[1]}</strong>{decision.options.find((option) => option.key === choices[decision.key])?.feedback}</li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <details className="clinic-reference">
        <summary>Read the reference design</summary>
        <div>
          <p>Keep low-risk work moving with temporary queue numbers that contain no patient information. Defer access to patient records and schedules until the server can verify the current role and assignment. The appointment assistant can give generic guidance offline if available, but must not retrieve appointment details without current authorization.</p>
          <p><strong>Tradeoff:</strong> The reception line still moves, but normal record access slows down. For urgent situations, staff would follow their clinic’s approved downtime procedure instead of guessing from a cached list.</p>
        </div>
      </details>
      <p className="clinic-note">All decisions are fictional. No accounts, patient data, or live actions.</p>
    </section>
  );
}
