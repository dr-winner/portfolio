"use client";

import { useState } from "react";
import Link from "next/link";
import type { ThreatScenario } from "@/content/academy-member-material";

export function AcademyDesignLab({ onReturnToStudio, threatScenarios }: { onReturnToStudio: () => void; threatScenarios: ThreatScenario[] }) {
  const [scenarioId, setScenarioId] = useState(threatScenarios[0]?.id);
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<{ id: string; protected: boolean }>();
  const scenario = threatScenarios.find((item) => item.id === scenarioId);
  const isEnabled = scenario ? !!enabled[scenario.id] : false;
  const outcome = result?.id === scenario?.id ? result : undefined;

  if (!scenario) return <p className="academy-pane">No policy exercises are available yet.</p>;

  return (
    <section className="academy-pane study-pane max-w-4xl mx-auto w-full py-4 space-y-5" aria-labelledby="design-lab-title">
      <div className="scale-card study-pane__head">
        <header>
          <p className="study-pane__label">Design Lab / Policy comparisons</p>
          <h2 id="design-lab-title">Review a security decision.</h2>
          <p>Choose a scenario, add its relevant control, and compare the expected result. These are simulated outcomes, not live requests.</p>
        </header>
        <button type="button" onClick={onReturnToStudio} className="scale-btn-back">← Return to lessons</button>
      </div>
      <div className="scale-card space-y-4">
        <h3>01 / Choose a boundary</h3>
        <div className="study-lab-controls">
          {threatScenarios.map((item) => (
            <button key={item.id} type="button" aria-pressed={scenario.id === item.id} className="study-lab-card"
              onClick={() => { setScenarioId(item.id); setResult(undefined); }}>
              <span className="study-pane__label">{item.category}</span>
              <strong className="block">{item.name}</strong>
            </button>
          ))}
        </div>
        <h3>02 / Review the control</h3>
        <p>{scenario.requestSummary}</p>
        <button type="button" aria-pressed={isEnabled} className="study-lab-card"
          onClick={() => { setEnabled((previous) => ({ ...previous, [scenario.id]: !isEnabled })); setResult(undefined); }}>
          <strong>{scenario.defenseLabel}</strong> · {isEnabled ? "On" : "Off"}
        </button>
        <h3>03 / See the expected outcome</h3>
        <button type="button" className="scale-btn-next" onClick={() => setResult({ id: scenario.id, protected: isEnabled })}>
          Review outcome
        </button>
        <div role="status">
          {outcome && (
            <div className="study-lab-result">
              <strong>{outcome.protected ? "Expected: request denied" : "Expected: boundary at risk"}</strong>
              <p>{outcome.protected ? scenario.mitigatedExplanation : scenario.vulnerableExplanation}</p>
            </div>
          )}
        </div>
      </div>
      <aside className="scale-card">
        <p className="study-pane__label">Related case / Offline authorization</p>
        <h3>The Resilient Clinic</h3>
        <p>A fictional clinic goes offline. Decide what can continue and what needs fresh authorization.</p>
        <Link href="/academy/resilient-clinic" className="underline underline-offset-4 font-semibold">Open the clinic exercise →</Link>
      </aside>
    </section>
  );
}
