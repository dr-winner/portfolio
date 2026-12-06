import type { EvidenceReceipt as EvidenceReceiptData } from "@/content/evidence";

export function EvidenceReceipt({ receipt }: { receipt: EvidenceReceiptData }) {
  return (
    <details id="proof-receipt" className="panel-quiet mt-6 scroll-mt-32 rounded-xl border border-[var(--line)]">
      <summary className="min-h-11 cursor-pointer px-5 py-4 text-sm font-medium text-[var(--fg)] marker:text-[var(--signal)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--signal)]">
        <span className="ml-1">View evidence</span>
        <span className="ml-2 inline-block font-mono text-[11px] text-[var(--fg-muted)]">{receipt.label}</span>
      </summary>
      <div className="border-t border-[var(--line)] px-5 pb-5 pt-4">
        <dl className="space-y-4 text-sm leading-relaxed">
          {[
            { label: "Role and scope", text: receipt.scope },
            { label: "What’s documented", text: receipt.documented },
            { label: "What this doesn’t prove", text: receipt.limitations },
            ...(receipt.note ? [{ label: receipt.note.heading, text: receipt.note.text }] : []),
          ].map(({ label, text }) => (
            <div key={label}>
              <dt className="font-medium text-[var(--fg)]">{label}</dt>
              <dd className="text-[var(--fg-muted)]">{text}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-3 flex flex-wrap gap-x-5">
          {receipt.artifacts.map(({ url, label }) => (
            <li key={url}>
              <a href={url} className="inline-flex min-h-11 items-center text-sm text-[var(--signal)] underline underline-offset-4">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
