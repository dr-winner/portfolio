import type { Metadata } from "next";
import Link from "next/link";
import { MergeRoom } from "@/components/site/MergeRoom";
import { SectionLabel } from "@/components/site/SectionLabel";

export const metadata: Metadata = {
  title: "The Merge Room",
  description: "Make a product-security decision on a fictional AI refund assistant in a 90-second pull request review.",
  alternates: { canonical: "/merge-room" },
};

export default function MergeRoomPage() {
  return (
    <div className="shell pb-[clamp(72px,9vw,128px)] pt-[clamp(40px,7vh,76px)]">
      <header className="max-w-3xl">
        <SectionLabel title="Product security review" />
        <h1 className="editorial-heading">
          The Merge Room.
        </h1>
        <p className="mt-5 font-mono text-xs uppercase tracking-[0.12em] text-[var(--signal)]">
          Ticket 409 · AI-assisted refunds · 90-second review
        </p>
        <p className="mt-4 max-w-[62ch] text-pretty leading-[var(--leading-body)] text-[var(--fg-muted)]">
          A support assistant can suggest a $450 refund. You’re reviewing the pull request before the feature
          ships. What would you require?
        </p>
      </header>
      <MergeRoom />
      <Link
        href="/work/llm-agent-security-lab"
        className="mt-8 inline-block underline decoration-[var(--line-strong)] underline-offset-4 hover:text-[var(--signal)]"
      >
        Read the agent security case study <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
