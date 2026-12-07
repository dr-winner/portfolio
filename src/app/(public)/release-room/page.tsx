import type { Metadata } from "next";
import Link from "next/link";
import { ReleaseRoom } from "./ReleaseRoom";
import "./release-room.css";
import "../tool-pages.css";

export const metadata: Metadata = {
  title: "The 17:42 Release",
  description: "A fictional, interactive product-security release review by Richard Winner Duvor.",
  alternates: { canonical: "/release-room" },
};

export default function ReleaseRoomPage() {
  return (
    <div className="tool-page">
      <ReleaseRoom />
      <div className="editorial-container tool-content release-followup">
        <section className="tool-section tool-banner">
          <div>
            <p className="tool-eyebrow">Keep exploring</p>
            <h2>Follow the decision.</h2>
            <p>Compare this fictional release with the agent lab’s documented checks, or try the shorter pull-request review.</p>
          </div>
          <div className="tool-actions">
            <Link className="tool-primary" href="/work/llm-agent-security-lab">Read the lab case study <span aria-hidden="true">↗</span></Link>
            <Link href="/merge-room">Go to the Merge Room <span aria-hidden="true">↗</span></Link>
          </div>
        </section>
      </div>
    </div>
  );
}
