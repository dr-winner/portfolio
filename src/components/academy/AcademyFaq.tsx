"use client";

import { useState } from "react";
import { academyCohort } from "@/content/academy";

export function AcademyFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  function toggle(idx: number) {
    setOpenIdx((current) => (current === idx ? null : idx));
  }

  return (
    <div className="grid gap-3">
      {academyCohort.faqs.map((faq, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={faq.q}
            className={`rounded-xl border-2 transition-colors ${
              isOpen
                ? "border-[#c8d1ea] bg-[#ffffff] shadow-sm"
                : "border-[#263b70]/20 bg-[#ffffff]/60 hover:border-[#263b70]/40 hover:bg-[#ffffff]"
            }`}
          >
            <button
              type="button"
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left"
            >
              <span className="text-[14.5px] font-mono font-bold leading-snug text-[#15182a]">
                {faq.q}
              </span>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-[#c8d1ea] font-mono text-[13px] font-black text-[#15182a] transition-transform duration-200 ${
                  isOpen ? "rotate-45 bg-[#dce6ff] text-[#213fdd]" : "bg-[#edf1ff]"
                }`}
              >
                +
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-[#263b70]/10 px-4 sm:px-5 pb-5 pt-3">
                <p className="text-[13.5px] leading-relaxed text-[#15182a]/80">{faq.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
