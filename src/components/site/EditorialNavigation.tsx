import Link from "next/link";
import { cvDownloadName, cvHref, site } from "@/content/site";
import { hasPublishedWriteups } from "@/content/writeups";

const pages = [
  ["Work", "/work"],
  ["About", "/about"],
  ["Academy", "/academy"],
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
          {pages.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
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
            <p>Application &amp; AI/LLM Security Engineer</p>
          </div>
          <div className="foot-group">
            <p>Portfolio</p>
            <Link href="/work">All work</Link>
            <Link href="/about">About Richard</Link>
            <Link href="/academy">Academy</Link>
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
          <a className="ml-auto" href="#main">Back to content <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
