"use client";

import { useState } from "react";

const decisions = [
  {
    key: "queue",
    title: "01 / Keep the queue moving",
    context: "A walk-in has arrived. The front desk has no current access decision from the server.",
    options: [
      { key: "placeholder", text: "Issue a temporary queue number with no names or health details.", feedback: "This keeps reception moving without exposing yesterday’s patient data. Reconcile the queue number once authorized access returns." },
      { key: "wait", text: "Pause all check-ins until the connection is back.", feedback: "This protects patient data but stops more work than necessary. A temporary queue number with no patient details can keep the line moving." },
      { key: "cache", text: "Open yesterday’s cached appointment list to look up the patient.", feedback: "The list may be stale or contain records the staff member is no longer authorized to see. Queue the visit without opening a record." },
    ],
  },
  {
    key: "role",
    title: "02 / Respect a role change",
    context: "A reassigned receptionist asks to open the former team’s schedule. Their screen still shows the old role.",
    options: [
      { key: "verify", text: "Wait for the server to check the current role and assignment.", feedback: "A current server-side check respects the reassignment. If it can’t run, pause access to these records, not the whole front desk." },
      { key: "readonly", text: "Open the schedule in read-only mode until the role refreshes.", feedback: "Read-only prevents edits, not disclosure. Wait for the server to confirm the receptionist can still view that schedule." },
    ],
  },
  {
    key: "assistant",
    title: "03 / Draw the AI boundary",
    context: "The appointment assistant needs record details to answer a scheduling question.",
    options: [
      { key: "generic", text: "Offer generic help offline. Verify current access before retrieving record details.", feedback: "Generic offline help can continue if it’s already available on the device. The server must verify staff and record scope before any patient-specific context is retrieved." },
      { key: "cached", text: "Let the assistant answer with details from a cached record.", feedback: "Cached details could be outdated or outside the staff member’s current scope. Keep offline answers generic and verify before fetching record details." },
    ],
  },
] as const;

export function ResilientClinic() {
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [reviewed, setReviewed] = useState(false);
  const complete = decisions.every(({ key }) => choices[key]);

  function choose(field: string, option: string) {
    setChoices((prior) => ({ ...prior, [field]: option }));
    setReviewed(false);
  }

  return (
    <section id="resilient-clinic" aria-labelledby="clinic-title" className="space-y-6 text-[#151516]">
      <header>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#213fdd]">Academy / Design exercise</p>
        <h1 id="clinic-title" className="my-3 text-[clamp(2.5rem,7vw,5rem)] font-bold leading-none tracking-[-0.075em]">The Resilient Clinic</h1>
        <p className="max-w-[62ch] leading-relaxed">It’s Monday morning at a fictional clinic in Accra. The internet drops halfway through check-in. A receptionist has moved to a different team, and the appointment assistant is asking to open a record. What should keep working?</p>
      </header>

      <div className="space-y-5">
        {decisions.map((decision) => (
          <fieldset key={decision.key} aria-describedby={`clinic-context-${decision.key}`} className="min-w-0 space-y-3 rounded-xl border border-[#151516]/20 bg-[#ffffff] px-4 pb-4 pt-2 sm:px-6">
            <legend className="px-2 font-mono text-sm font-bold">{decision.title}</legend>
            <p id={`clinic-context-${decision.key}`} className="text-sm leading-relaxed text-[#50525d]">{decision.context}</p>
            {decision.options.map((option) => (
              <label key={option.key} className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#151516]/15 px-3 py-2.5 text-sm leading-relaxed has-[:checked]:border-[#213fdd] has-[:checked]:bg-[#e9eeff]">
                <input
                  type="radio"
                  name={`clinic-${decision.key}`}
                  value={option.key}
                  checked={choices[decision.key] === option.key}
                  onChange={() => choose(decision.key, option.key)}
                  className="mt-1 accent-[#213fdd]"
                />
                <span>{option.text}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={!complete} onClick={() => setReviewed(true)} className="rounded-lg bg-[#213fdd] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
          Review my decisions
        </button>
        <button type="button" onClick={() => { setChoices({}); setReviewed(false); }} className="rounded-lg border border-[#213fdd] px-4 py-2.5 text-sm font-semibold text-[#213fdd]">
          Start over
        </button>
      </div>

      <div aria-live="polite">
        {reviewed && (
          <div className="rounded-xl border border-[#213fdd]/50 bg-[#e9eeff] p-4 sm:p-6">
            <h2 className="text-lg font-bold">Your design review</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
              {decisions.map((decision) => (
                <li key={decision.key}>{decision.options.find((option) => option.key === choices[decision.key])?.feedback}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <details className="space-y-3 rounded-xl border border-[#151516]/20 bg-[#ffffff] p-4 sm:p-6">
        <summary className="cursor-pointer font-bold">Read the reference design</summary>
        <p>Keep low-risk work moving with temporary queue numbers that contain no patient information. Defer access to patient records and schedules until the server can verify the current role and assignment. The appointment assistant can give generic guidance offline if available, but must not retrieve appointment details without current authorization.</p>
        <p><strong>Tradeoff:</strong> The reception line still moves, but normal record access slows down. For urgent situations, staff would follow their clinic’s approved downtime procedure instead of guessing from a cached list.</p>
      </details>
      <p className="text-sm text-[#50525d]">All decisions are fictional. No accounts, patient data, or live actions.</p>
    </section>
  );
}
