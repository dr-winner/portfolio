"use client";

import { useState } from "react";

import type { CheatsheetSection } from "@/content/academy-member-material";

export function AcademyCheatsheets({ onReturnToStudio, cheatsheetSections }: { onReturnToStudio: () => void; cheatsheetSections: CheatsheetSection[] }) {
  const [activeSection, setActiveSection] = useState<string>("appsec");

  const current = cheatsheetSections.find((s) => s.id === activeSection) ?? cheatsheetSections[0];

  return (
    <div className="academy-pane max-w-4xl mx-auto w-full py-4 space-y-6">
      <div className="scale-card">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#263b70]/10 pb-4 mb-6 gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#213fdd]">
              <span>REFERENCE CHEATSHEETS</span>
              <span>•</span>
              <span>Production Security Rules</span>
            </div>
            <h3 className="mt-1 text-[24px] sm:text-[28px] font-mono font-bold text-[#15182a]">
              Security & Latency Cheatsheets
            </h3>
            <p className="mt-1.5 text-[13.5px] text-[#15182a]/70 max-w-[60ch]">
              Hardened rules for AppSec, LLM agent boundaries, multi-tenant isolation, and critical latency budgets.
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

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#263b70]/10 pb-3 mb-6">
          {cheatsheetSections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              aria-pressed={activeSection === sec.id}
              onClick={() => setActiveSection(sec.id)}
              className={`rounded-lg px-3 py-1.5 font-mono text-[12px] font-bold transition-colors ${
                activeSection === sec.id
                  ? "bg-[#dce6ff] text-[#213fdd] border-[1.5px] border-[#c8d1ea] shadow-sm"
                  : "text-[#15182a]/70 hover:text-[#15182a]"
              }`}
            >
              {sec.title.split(" ")[0]} ({sec.badge})
            </button>
          ))}
        </div>

        {/* Section Content */}
        <div className="space-y-6">
          <h2 className="text-[19px] font-bold text-[#15182a]">
            {current.title}
          </h2>

          <div className="space-y-4">
            {current.items.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border-[1.5px] border-[#c8d1ea] bg-[#ffffff] p-4 shadow-sm space-y-2.5"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <h3 className="font-bold text-[14px] text-[#15182a]">
                    {item.rule}
                  </h3>
                  {item.metric && (
                    <span className="rounded bg-[#dce6ff] text-[#213fdd] border border-[#c8d1ea] px-2 py-0.5 font-extrabold text-[11.5px]">
                      {item.metric}
                    </span>
                  )}
                </div>

                <p className="text-[13px] leading-relaxed text-[#15182a]/80">
                  {item.description}
                </p>

                {(item.badCode || item.goodCode) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1 font-mono text-[11.5px]">
                    {item.badCode && (
                      <div className="rounded-lg border border-[#ef4444]/40 bg-[#fee2e2]/40 p-2.5 text-[#991b1b]">
                        <p className="text-[10px] font-bold uppercase mb-1">Vulnerable Pattern</p>
                        <code className="text-[11px] block overflow-x-auto">{item.badCode}</code>
                      </div>
                    )}
                    {item.goodCode && (
                      <div className="rounded-lg border border-[#10b981]/40 bg-[#dcfce7]/40 p-2.5 text-[#14532d]">
                        <p className="text-[10px] font-bold uppercase mb-1">✓ Hardened Pattern</p>
                        <code className="text-[11px] block overflow-x-auto">{item.goodCode}</code>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
