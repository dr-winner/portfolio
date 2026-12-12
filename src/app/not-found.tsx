import { Contours } from "@/components/site/Contours";
import type { Metadata } from "next";
import Link from "next/link";
import { RequestedPath } from "@/components/site/RequestedPath";
import { EditorialFooter, EditorialHeader } from "@/components/site/EditorialNavigation";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="editorial-public">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <EditorialHeader />
      <main id="main" tabIndex={-1} className="portfolio-surface grow">
        <Contours />
        <div className="editorial-container editorial-error">
          <div>
            <p className="error-label">HTTP 404 / Page not found</p>
            <h1>This route ends here.</h1>
            <p>
              The page may have moved, or the address may be incomplete. You can pick up from the homepage or go
              straight to the work.
            </p>
            <div className="error-actions">
              <Link href="/">
                Back home <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/work">View case studies</Link>
            </div>
          </div>
          <div className="error-diagram" aria-label="Requested page">
            <span>Route check / 404</span>
            <strong>404</strong>
            <p>
              <RequestedPath />
            </p>
          </div>
        </div>
      </main>
      <EditorialFooter />
    </div>
  );
}
