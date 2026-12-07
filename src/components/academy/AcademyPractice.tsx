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
    <div className="academy-pane study-pane max-w-4xl mx-auto w-full py-4 space-y-6">
      <div className="scale-card">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#26201b]/10 pb-4 mb-6 gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#10b981]">
              <span>PRACTICE / CHECK UNDERSTANDING</span>
              <span>•</span>
              <span>{practiceChallenges.length} short checks</span>
            </div>
            <h3 className="mt-1 text-[24px] sm:text-[28px] font-mono font-bold text-[#26201b]">
              Choose the control.
            </h3>
            <p className="mt-1.5 text-[13.5px] text-[#26201b]/70 max-w-[60ch]">
              Use the evidence in each fictional case to pick a control. Every answer explains the reasoning.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="font-mono text-[12px] font-bold px-3 py-1.5 rounded-lg border border-[#26201b]/30 bg-[#ffffff]">
              {score} correct · {Object.keys(revealed).length}/{practiceChallenges.length} answered
            </span>
            <button
              type="button"
              onClick={onReturnToStudio}
              className="scale-btn-back"
            >
              ← Return to lessons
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
                className="rounded-xl border-[1.5px] border-[#26201b] bg-[#ffffff] p-5 shadow-sm space-y-3.5"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-bold text-[#10b981] uppercase">
                    DRILL {idx + 1} · {ch.category}
                  </span>
                  <span className="text-[#26201b]/50">Single Choice</span>
                </div>

                <h3 className="text-[17px] font-bold text-[#26201b]">
                  {ch.title}
                </h3>

                <p className="text-[13.5px] leading-relaxed text-[#26201b]/80">
                  {ch.scenario}
                </p>

                <div className="study-lab-result">
                  <p className="study-pane__label">Evidence</p>
                  <p>{ch.evidence}</p>
                </div>
                {isAnswered && (
                  <p className="font-semibold" role="status">
                    {ch.options.find((option) => option.id === chosenId)?.isCorrect ? "Correct control." : "Not quite. Review the control below."}
                  </p>
                )}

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
                        disabled={isAnswered}
                        className={`flex w-full items-start gap-3 rounded-lg border-[1.5px] p-3 text-left transition-all ${
                          showCorrect
                            ? "border-[#10b981] bg-[#dcfce7] text-[#14532d]"
                            : showIncorrect
                              ? "border-[#ef4444] bg-[#fee2e2] text-[#991b1b]"
                              : isSelected
                                ? "border-[#26201b] bg-[#c5e8b7] text-[#1b4332]"
                                : "border-[#26201b]/20 bg-[#ffffff] hover:border-[#26201b] hover:bg-[#ede5d8]/40"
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
                {isAnswered && (
                  <button className="scale-btn-back" type="button" onClick={() => {
                    setRevealed((previous) => Object.fromEntries(Object.entries(previous).filter(([id]) => id !== ch.id)));
                    setSelectedAnswers((previous) => Object.fromEntries(Object.entries(previous).filter(([id]) => id !== ch.id)));
                  }}>Retry this check</button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
