"use client";

import { useRef, useState } from "react";
import type { clinicDecisions } from "@/content/academy-member-material";
import { ClinicStage } from "./ClinicStage";
import { clinicBeats, clinicScene, type ClinicChoices, type ClinicDecisionKey } from "./clinic-story";

export function ResilientClinic({ decisions }: { decisions: typeof clinicDecisions }) {
  const [active, setActive] = useState(0);
  const [choices, setChoices] = useState<ClinicChoices>({});
  const [reviewed, setReviewed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  const beat = clinicBeats[active];
  const decision = decisions.find(({ key }) => key === beat.id);
  const selected = decision?.options.find(({ key }) => key === choices[decision.key]);
  const chosenCount = decisions.filter(({ key }) => choices[key]).length;
  const complete = chosenCount === decisions.length;
  const last = active === clinicBeats.length - 1;
  const scene = clinicScene(beat.id, choices);

  function goTo(index: number) {
    if (index < 0 || index >= clinicBeats.length) return;
    setActive(index);
    setReviewed(false);
    heading.current?.focus({ preventScroll: true });
  }

  function choose(field: ClinicDecisionKey, option: string) {
    setChoices((prior) => ({ ...prior, [field]: option }));
    setReviewed(false);
  }

  function reset() {
    setChoices({});
    setReplay((n) => n + 1);
    goTo(0);
  }

  return (
    <section id="resilient-clinic" aria-labelledby="clinic-work-title" className="ac-width clinic-work">
      <div className="clinic-work__intro">
        <div>
          <p className="ac-kicker"><span /> Your response</p>
          <h2 id="clinic-work-title">Make the calls.</h2>
        </div>
        <p>Follow the outage, choose what the clinic should do, and see each decision change the system map.</p>
      </div>

      <div className="clinic-progress">
        <progress value={chosenCount} max={decisions.length} aria-label="Design decisions completed" />
        <span>{chosenCount} / {decisions.length} decisions made</span>
      </div>

      <nav className="clinic-steps" aria-label="Clinic scenario steps">
        {clinicBeats.map(({ id, label }, index) => {
          const key = decisions.find((item) => item.key === id)?.key;
          return (
            <button key={id} type="button" aria-current={active === index ? "step" : undefined}
              onClick={() => goTo(index)} data-answered={key ? Boolean(choices[key]) : undefined}>
              <span aria-hidden="true">{key && choices[key] ? "✓" : String(index + 1).padStart(2, "0")}</span>{label}
            </button>
          );
        })}
      </nav>

      <div className="clinic-story">
        <ClinicStage key={`${beat.id}-${selected?.key ?? "default"}`} scene={scene} paused={paused} replay={replay}
          onPause={() => setPaused((value) => !value)} onReplay={() => { setPaused(false); setReplay((n) => n + 1); }} />
        <div className="clinic-guide">
          <p className="clinic-guide__index">Scene {active + 1} / {clinicBeats.length} <span>{decision ? "Decision" : last ? "Resolution" : "Incident"}</span></p>
          <h3 ref={heading} tabIndex={-1}>{beat.headline}</h3>
          {decision ? (
            <fieldset aria-describedby={`clinic-context-${decision.key}`} className="clinic-card clinic-card--scene">
              <legend>{decision.title.split(" / ")[1]}</legend>
              <p id={`clinic-context-${decision.key}`}>{decision.context}</p>
              <div className="clinic-options">
                {decision.options.map((option) => (
                  <label key={option.key}>
                    <input type="radio" name={`clinic-${decision.key}`} value={option.key}
                      checked={choices[decision.key] === option.key} onChange={() => choose(decision.key, option.key)} />
                    <span>{option.text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : <p className="clinic-guide__context">{beat.context}</p>}

          <div className="clinic-change" data-tone={scene.tone} aria-live="polite" aria-atomic="true">
            <p className="clinic-change__label">{selected || !decision ? "What changed" : "What to watch"}</p>
            <p>{scene.note}</p>
            {selected && <p className="clinic-change__detail">{selected.feedback}</p>}
          </div>

          <div className="clinic-navigation">
            <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0}>← Back</button>
            {last ? (
              complete ? <button type="button" className="clinic-navigation__next" onClick={() => setReviewed(true)}>Review my decisions</button>
                : <button type="button" className="clinic-navigation__next" onClick={() => goTo(clinicBeats.findIndex(({ id }) => decisions.some(({ key }) => id === key && !choices[key])))}>Go to unanswered decision</button>
            ) : <button type="button" className="clinic-navigation__next" onClick={() => goTo(active + 1)}>{clinicBeats[active + 1].label} →</button>}
          </div>
        </div>
      </div>

      <div className="clinic-foot">
        <p className="clinic-note">Fictional scenario. No accounts, patient data, or live actions.</p>
        <button type="button" onClick={reset}>Start over</button>
      </div>

      <div aria-live="polite">
        {reviewed && (
          <div className="clinic-review">
            <p className="ac-kicker"><span /> Outcome</p>
            <h3>Your design review</h3>
            <ol>
              {decisions.map((item) => (
                <li key={item.key}><strong>{item.title.split(" / ")[1]}</strong>{item.options.find((option) => option.key === choices[item.key])?.feedback}</li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <details className="clinic-reference">
        <summary>Read the reference design</summary>
        <div>
          <p>Keep low-risk work moving with temporary queue numbers that contain no patient information. Defer access to patient records and schedules until the server can verify the current role and assignment. The appointment assistant can give generic guidance offline if available, but must not retrieve appointment details without current authorization.</p>
          <p><strong>Tradeoff:</strong> The reception line still moves, but normal record access slows down. For urgent situations, staff follow their approved downtime procedure instead of guessing from a cached list.</p>
        </div>
      </details>
    </section>
  );
}
