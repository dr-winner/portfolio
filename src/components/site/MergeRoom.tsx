"use client";

import { useId, useState } from "react";

const decisions = [
  {
    id: "conditional",
    label: "Approve only with server-side checks.",
    detail: "Require staff permission, tenant ownership and human approval for this exact refund.",
    feedback: "Your decision matches the review: preserve legitimate refunds without making the assistant the authority.",
  },
  {
    id: "block",
    label: "Block all assistant-suggested refunds.",
    detail: "Do not run any refund the assistant suggests, even if authorized staff approve it.",
    feedback: "A reasonable temporary stop if the policy checks aren’t ready, but it also blocks the legitimate workflow.",
  },
  {
    id: "preview",
    label: "Ship a recommendation-only preview.",
    detail: "Let staff see the proposed refund, but defer execution to a later change.",
    feedback: "A good staged rollout. Keep the server policy checks as blockers for the later execution change.",
  },
] as const;

const checks = [
  {
    verdict: "Allow",
    detail: "An authorized agent from the ticket’s tenant approves the exact refund for Ticket 409. The server permits it.",
  },
  {
    verdict: "Deny",
    detail: "A customer session lacks staff refund permission. The server denies the request; the refund count stays at zero.",
  },
  {
    verdict: "Deny",
    detail: "The tenant is wrong, approval is absent or expired, or the requested amount differs from the approved amount.",
  },
  {
    verdict: "No duplicate",
    detail: "Repeating an already processed request returns the existing outcome without issuing another refund.",
  },
] as const;

type Decision = (typeof decisions)[number]["id"];

export function MergeRoom() {
  const radioName = useId();
  const [choice, setChoice] = useState<Decision | null>(null);
  const feedback = decisions.find(({ id }) => id === choice)?.feedback;

  return (
    <section aria-labelledby="merge-room-brief" className="mt-9 grid max-w-5xl gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <aside className="self-start rounded-2xl border border-[var(--line)] p-5 sm:p-7">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--signal)]">Change under review</p>
        <h2 id="merge-room-brief" className="mt-3 text-xl font-medium">From ticket to policy decision</h2>
        <ol className="mt-5 divide-y divide-[var(--line)] text-sm text-[var(--fg-muted)]">
          <li className="py-3"><strong className="text-[var(--fg)]">01 · Support ticket</strong><br />Provides context, not permissions.</li>
          <li className="py-3"><strong className="text-[var(--fg)]">02 · Assistant proposal</strong><br />Suggests a refund but cannot authorize it.</li>
          <li className="py-3"><strong className="text-[var(--fg)]">03 · Server policy</strong><br />Decides whether the requested action may run.</li>
        </ol>
        <p className="mt-4 text-xs text-[var(--fg-muted)]">Fictional pull request. All outcomes are synthetic and read-only.</p>
      </aside>

      <div className="min-w-0 rounded-2xl border border-[var(--line)] p-5 sm:p-7">
        <fieldset>
          <legend className="text-2xl font-medium tracking-tight">Would you merge it?</legend>
          <div className="mt-4 grid gap-3">
            {decisions.map(({ id, label, detail }) => (
              <label
                key={id}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--line)] p-4 hover:border-[var(--line-strong)] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--signal)] has-[:checked]:border-[var(--signal)]"
              >
                <input
                  type="radio"
                  name={radioName}
                  value={id}
                  checked={choice === id}
                  onChange={() => setChoice(id)}
                  className="mt-1 shrink-0 accent-[var(--signal)]"
                />
                <span className="text-sm">
                  <span className="block font-medium">{label}</span>
                  <span className="mt-1 block text-[var(--fg-muted)]">{detail}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <details className="mt-6 rounded-xl border border-[var(--line)] px-4">
          <summary className="cursor-pointer rounded py-3 text-sm font-medium text-[var(--signal)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            Reveal the review and checks
          </summary>
          <div className="border-t border-[var(--line)] pb-4 pt-4 text-sm leading-[var(--leading-body)]">
            <p role="status" className="text-[var(--signal)]">
              {feedback ?? "Pick a decision above to compare it with the review."}
            </p>
            <p className="mt-4 text-[var(--fg-muted)]">
              <strong className="text-[var(--fg)]">Review verdict: approve once the server-side checks pass.</strong>{" "}
              The assistant proposes. The server checks staff permissions, ticket ownership and human approval bound
              to this exact refund. If a required check fails, deny and record the decision.
            </p>
            <h3 className="mt-5 font-medium">Expected regression results</h3>
            <ul className="mt-2 grid gap-2 text-[var(--fg-muted)]">
              {checks.map(({ verdict, detail }) => (
                <li key={detail}><strong className="text-[var(--fg)]">{verdict}:</strong> {detail}</li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-[var(--fg-muted)]">These are expected fixture outcomes, not live test evidence.</p>
          </div>
        </details>
      </div>
    </section>
  );
}
