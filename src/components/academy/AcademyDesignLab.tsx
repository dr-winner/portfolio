"use client";

import { useState } from "react";

import type { ThreatScenario } from "@/content/academy-member-material";

export function AcademyDesignLab({ onReturnToStudio, threatScenarios }: { onReturnToStudio: () => void; threatScenarios: ThreatScenario[] }) {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("idor");
  const [defenses, setDefenses] = useState<Record<string, boolean>>({});
  const [showResult, setShowResult] = useState(false);
  const currentScenario = threatScenarios.find((s) => s.id === selectedScenarioId) ?? threatScenarios[0];
  const isDefenseActive = Boolean(defenses[currentScenario.id]);

  const toggleDefense = () => {
    setShowResult(false);
    setDefenses((prev) => ({ ...prev, [currentScenario.id]: !prev[currentScenario.id] }));
  };

  return (
    <div className="academy-pane max-w-4xl mx-auto w-full py-4 space-y-6">
      <aside className="scale-card">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#213fdd]">New design exercise</p>
        <h2 className="mt-1 font-bold">The Resilient Clinic</h2>
        <p className="my-2 text-sm">A fictional clinic goes offline. Decide what can still work and what must wait for fresh authorization.</p>
        <a href="/academy/resilient-clinic" className="text-sm font-semibold text-[#213fdd] underline underline-offset-4">Open the clinic exercise →</a>
      </aside>

      <div className="scale-card">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#263b70]/10 pb-4 mb-6 gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#213fdd]">
              <span>THREAT MODELING LAB</span>
              <span>•</span>
              <span>Interactive Simulator</span>
            </div>
            <h3 className="mt-1 text-[24px] sm:text-[28px] font-mono font-bold text-[#15182a]">
              Interactive Defense Simulator
            </h3>
            <p className="mt-1.5 text-[13.5px] text-[#15182a]/70 max-w-[60ch]">
              Select a scenario and compare the expected behavior with its control off or on.
            </p>
          </div>

          <button
            type="button"
            onClick={onReturnToStudio}
            className="scale-btn-back self-start sm:self-auto"
          >
            ← Back to Studio
          </button>
        </div>

        {/* Threat Scenarios Selection Pills */}
        <div>
          <label className="block font-mono text-[11px] font-bold text-[#15182a]/70 uppercase tracking-wider mb-2">
            1. Select Scenario
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {threatScenarios.map((sc) => (
              <button
                key={sc.id}
                aria-pressed={selectedScenarioId === sc.id}
                type="button"
                onClick={() => {
                  setSelectedScenarioId(sc.id);
                  setShowResult(false);
                }}
                className={`rounded-xl border-[1.5px] p-3 text-left transition-colors ${
                  selectedScenarioId === sc.id
                    ? "border-[#c8d1ea] bg-[#dce6ff] text-[#213fdd] shadow-sm font-bold"
                    : "border-[#263b70]/20 bg-[#ffffff] text-[#15182a]/80 hover:border-[#213fdd]"
                }`}
              >
                <span className="font-mono text-[10px] uppercase opacity-75">{sc.category}</span>
                <p className="text-[12.5px] font-bold leading-snug mt-0.5">{sc.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Defense Controls */}
        <div className="pt-2">
          <label className="block font-mono text-[11px] font-bold text-[#15182a]/70 uppercase tracking-wider mb-2">
            2. Toggle Architectural Defenses
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <button type="button" onClick={toggleDefense} aria-pressed={isDefenseActive}
              className={`rounded-xl border-[1.5px] p-2.5 text-left transition-colors font-mono text-[11.5px] ${isDefenseActive ? "border-[#10b981] bg-[#dcfce7] text-[#14532d] font-bold" : "border-[#263b70]/20 bg-[#ffffff] text-[#15182a]/75"}`}>
              <div className="flex items-center justify-between gap-2">
                <span>{currentScenario.defenseLabel}</span>
                <span>{isDefenseActive ? "ON" : "OFF"}</span>
              </div>
            </button>
          </div>
        </div>

        {/* Simulation Sandbox Box */}
        <div className="rounded-xl border-[1.5px] border-[#c8d1ea] bg-[#ffffff] p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap gap-3 items-center justify-between border-b border-[#263b70]/10 pb-3">
            <div>
              <span className="font-mono text-[10px] font-bold text-[#213fdd] uppercase">ACTIVE SCENARIO</span>
              <p className="font-mono text-[12px] font-bold text-[#15182a] mt-0.5">{currentScenario.requestSummary}</p>
            </div>

            <button
              type="button"
              onClick={() => setShowResult(true)}
              className="scale-btn-next !py-2 !px-5 !text-[12.5px]"
            >
              Run simulation
            </button>
          </div>

          {/* Outcome Status */}
          {showResult && (
            <div role="status"
              className={`rounded-xl border-2 p-4 text-[13px] leading-relaxed transition-colors ${
                isDefenseActive
                  ? "border-[#10b981] bg-[#dcfce7] text-[#14532d]"
                  : "border-[#ef4444] bg-[#fee2e2] text-[#991b1b]"
              }`}
            >
              <div className="flex items-center gap-2 font-mono text-[12px] font-extrabold uppercase mb-1">
                <span>{isDefenseActive ? "EXPECTED: REQUEST DENIED" : "EXPECTED: CONTROL MISSING"}</span>
              </div>
              <p className="mt-1 font-mono text-[12.5px]">
                {isDefenseActive ? currentScenario.mitigatedExplanation : currentScenario.vulnerableExplanation}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
