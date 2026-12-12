import { Contours } from "@/components/site/Contours";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { MergeRoom } from "@/components/site/MergeRoom";
import "../tool-pages.css";

export const metadata = pageMetadata("merge-room", "Make a product-security decision on a fictional AI refund assistant in a 90-second pull request review.");

export default function MergeRoomPage() {
  return (
    <div className="tool-page merge-review">
      <header className="tool-masthead portfolio-surface" data-enter="">
        <Contours />
        <div className="editorial-container tool-masthead-grid">
          <div>
            <p className="tool-eyebrow">Product security / Review exercise</p>
            <h1>The <em>Merge Room.</em></h1>
            <p className="tool-deck">A support assistant can suggest a $450 refund. You’re reviewing the pull request before it ships. What would you require?</p>
          </div>
          <div className="tool-docket">
            <p className="tool-eyebrow">Review brief</p>
            <dl>
              <div><dt>Ticket</dt><dd>409 / Refund assistant</dd></div>
              <div><dt>Format</dt><dd>Fictional · Read-only</dd></div>
              <div><dt>Length</dt><dd>About 90 seconds</dd></div>
            </dl>
            <a className="tool-jump" href="#merge-room-brief">Open the review <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </header>

      <div className="editorial-container tool-content merge-workspace">
        <MergeRoom />
        <section className="tool-section tool-banner">
          <div>
            <p className="tool-eyebrow">Related / Case study</p>
            <h2>From decision to evidence.</h2>
            <p>See how the agent security lab documents policy checks and audit evidence.</p>
          </div>
          <div className="tool-actions">
            <Link className="tool-primary" href="/work/llm-agent-security-lab">Read the case study <span aria-hidden="true">↗</span></Link>
            <Link href="/release-room">Try the release review <span aria-hidden="true">↗</span></Link>
          </div>
        </section>
      </div>
    </div>
  );
}
