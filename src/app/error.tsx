"use client";

import { Contours } from "@/components/site/Contours";
import { EditorialHeader, EditorialFooter } from "@/components/site/EditorialNavigation";
import Link from "next/link";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="editorial-public">
      <a href="#main" className="skip-link">Skip to content</a>
      <EditorialHeader />
      <main id="main" tabIndex={-1} className="portfolio-surface grow">
        <Contours />
        <div className="editorial-container editorial-error">
          <div>
            <p className="error-label">Loading error</p>
            <h1>This page couldn’t load.</h1>
            <p>Try again or return to the homepage.</p>
            <div className="error-actions">
              <button type="button" onClick={reset}>Try again</button>
              <Link href="/">Back home</Link>
            </div>
          </div>
          <div className="error-diagram"><span>Reference</span><p>{error.digest ?? "Unavailable"}</p></div>
        </div>
      </main>
      <EditorialFooter />
    </div>
  );
}
