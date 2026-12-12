"use client";

import { useState } from "react";

import type { PracticeChallenge } from "@/content/academy-member-material";

export function AcademyPractice({ onReturnToStudio, practiceChallenges }: { onReturnToStudio: () => void; practiceChallenges: PracticeChallenge[] }) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const handleSelect = (challengeId: string, optionId: string) => {
    if (revealed[challengeId]) return;
    setSelectedAnswers((prev) => ({ ...prev, [challengeId]: optionId }));
    setRevealed((prev) => ({ ...prev, [challengeId]: true }));
  };

  const score = Object.keys(revealed).filter((id) => {
    const ch = practiceChallenges.find((c) => c.id === id);
    const chosen = selectedAnswers[id];
    return ch?.options.find((o) => o.id === chosen)?.isCorrect;
  }).length;

  return (
    <div className="academy-pane max-w-4xl mx-auto w-full py-4 space-y-6">
      <div className="scale-card">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#263b70]/10 pb-4 mb-6 gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#213fdd]">
              <span>PRACTICE LAB</span>
              <span>•</span>
              <span>{practiceChallenges.length} Interactive Drills</span>
            </div>
            <h3 className="mt-1 text-[24px] sm:text-[28px] font-mono font-bold text-[#15182a]">
              Security Architecture Drills
            </h3>
            <p className="mt-1.5 text-[13.5px] text-[#15182a]/70 max-w-[60ch]">
              Diagnose real-world AppSec, Cloud, and LLM architecture vulnerabilities. Inspect backend code, trace trust boundary failures, and select the deterministic defense.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="font-mono text-[12px] font-bold px-3 py-1.5 rounded-lg border border-[#263b70]/30 bg-[#ffffff]">
              Score: {score} / {practiceChallenges.length}
            </span>
            <button
              type="button"
              onClick={onReturnToStudio}
              className="scale-btn-back"
            >
              ← Back to Studio
            </button>
          </div>
        </div>

        {/* Challenges List */}
        <div className="space-y-6">
          {practiceChallenges.map((ch, idx) => {
            const isAnswered = !!revealed[ch.id];
            const chosenId = selectedAnswers[ch.id];

            return (
              <div
                key={ch.id}
                className="rounded-xl border-[1.5px] border-[#c8d1ea] bg-[#ffffff] p-5 shadow-sm space-y-3.5"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-bold text-[#213fdd] uppercase">
                    DRILL {idx + 1} · {ch.category}
                  </span>
                  <span className="text-[#15182a]/75">Single Choice</span>
                </div>

                <h3 className="text-[17px] font-bold text-[#15182a]">
                  {ch.title}
                </h3>

                <p className="text-[13.5px] leading-relaxed text-[#15182a]/80">
                  {ch.scenario}
                </p>

                {/* Code Block */}
                <pre className="rounded-xl border border-[#263b70]/20 bg-[#f3f5ff] p-3.5 font-mono text-[12px] leading-relaxed text-[#15182a] overflow-x-auto">
                  <code>{ch.evidence}</code>
                </pre>

                {/* Options List */}
                <div className="space-y-2 pt-1">
                  {ch.options.map((opt) => {
                    const isSelected = chosenId === opt.id;
                    const showCorrect = isAnswered && opt.isCorrect;
                    const showIncorrect = isAnswered && isSelected && !opt.isCorrect;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelect(ch.id, opt.id)}
                        aria-pressed={isSelected}
                        disabled={isAnswered}
                        className={`flex w-full items-start gap-3 rounded-lg border-[1.5px] p-3 text-left transition-colors ${
                          showCorrect
                            ? "border-[#10b981] bg-[#dcfce7] text-[#14532d]"
                            : showIncorrect
                              ? "border-[#ef4444] bg-[#fee2e2] text-[#991b1b]"
                              : isSelected
                                ? "border-[#c8d1ea] bg-[#dce6ff] text-[#213fdd]"
                                : "border-[#263b70]/20 bg-[#ffffff] hover:border-[#213fdd] hover:bg-[#dce6ff]/40"
                        }`}
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current font-mono text-[11px] font-bold">
                          {showCorrect ? "✓" : showIncorrect ? "✕" : opt.id.toUpperCase()}
                        </span>
                        <div className="flex-1">
                          <p className="text-[13px] leading-snug font-medium">
                            {opt.label}
                          </p>
                          {isAnswered && (opt.isCorrect || isSelected) && (
                            <p className="mt-1.5 text-[11.5px] opacity-90 leading-relaxed border-t border-current/20 pt-1.5 font-mono">
                              {opt.explanation}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
