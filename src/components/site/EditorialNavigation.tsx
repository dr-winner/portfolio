import { NavigationLinks } from "./NavigationLinks";
import Link from "next/link";
import { cvDownloadName, cvHref, site } from "@/content/site";
import { hasPublishedWriteups } from "@/content/writeups";

const pages = [
  ["Services", "/#services"],
  ["Work", "/work"],
  ["About", "/about"],
  ...(hasPublishedWriteups() ? [["Writing", "/writing"] as const] : []),
  ["Contact", "/contact"],
] as const;

export function EditorialHeader() {
  return (
    <header className="editorial-header">
      <div className="editorial-container editorial-nav">
        <Link className="editorial-wordmark" href="/" aria-label="drWinner, Richard Winner Duvor’s homepage">
          <span aria-hidden="true">RW</span> drWinner
        </Link>
        <nav aria-label="Main navigation">
          <NavigationLinks pages={pages} />
        </nav>
        <a className="editorial-cv" href={cvHref} download={cvDownloadName}>Download CV <span aria-hidden="true">↓</span></a>
      </div>
    </header>
  );
}

export function EditorialFooter() {
  return (
    <footer className="editorial-footer">
      <div className="editorial-container">
        <div className="editorial-foot-grid">
          <div className="foot-identity">
            <Link className="editorial-wordmark" href="/" aria-label="drWinner, Richard Winner Duvor’s homepage">
              <span aria-hidden="true">RW</span> drWinner
            </Link>
            <p>Richard Winner Duvor</p>
            <p>Application, AI &amp; Cloud Security · Web &amp; API Pentesting</p>
          </div>
          <div className="foot-group">
            <p>Portfolio</p>
            <Link href="/work">All work</Link>
            <Link href="/about">About Richard</Link>
            {hasPublishedWriteups() ? <Link href="/writing">Writing</Link> : null}
            <Link href="/security">Security &amp; disclosure</Link>
          </div>
          <div className="foot-group">
            <p>Connect</p>
            <Link href="/contact">Contact</Link>
            <a href={site.links.github}>GitHub</a>
            <a href={site.links.linkedin}>LinkedIn</a>
            <a href={cvHref} download={cvDownloadName}>Download CV</a>
          </div>
        </div>
        <div className="editorial-foot-tail">
          <div className="foot-experiments" aria-label="Experiments and learning">
            <Link href="/merge-room">The Merge Room</Link>
            <Link href="/release-room">The 17:42 Release</Link>
            <Link href="/academy">Academy</Link>
          </div>
          <a className="ml-auto" href="#main">Back to content <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
