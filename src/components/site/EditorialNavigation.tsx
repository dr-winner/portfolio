import Link from "next/link";
import { cvDownloadName, cvHref, site } from "@/content/site";

export function EditorialHeader({ home = false }: { home?: boolean }) {
  return (
    <header className="editorial-header">
      <div className="editorial-container editorial-nav">
        <Link className="editorial-wordmark" href="/" aria-label="drWinner, Richard Winner Duvor’s homepage">
          <span aria-hidden="true">RW</span> drWinner
        </Link>
        <nav aria-label="Main navigation">
          <Link href={home ? "#work" : "/work"}>Work</Link>
          <Link href={home ? "#about" : "/about"}>About</Link>
          <Link href="/academy">Academy</Link>
          <Link href={home ? "#contact" : "/contact"}>Contact</Link>
        </nav>
        <a className="editorial-cv" href={cvHref} download={cvDownloadName}>Download CV</a>
      </div>
    </header>
  );
}

export function EditorialFooter() {
  return (
    <footer className="editorial-footer">
      <div className="editorial-container editorial-foot">
        <p>Richard Winner Duvor / Accra, Ghana</p>
        <div className="editorial-foot-links">
          <a href={site.links.github}>GitHub</a>
          <a href={site.links.linkedin}>LinkedIn</a>
          <Link href="/academy">Academy</Link>
          <Link href="/security">Security</Link>
        </div>
      </div>
    </footer>
  );
}
