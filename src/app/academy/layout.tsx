import Link from "next/link";
import type { Metadata } from "next";
import "./academy-theme.css";
import "./academy-editorial.css";

export const metadata: Metadata = {
  title: { default: "Application Security Academy", template: "%s | Richard Winner Duvor" },
  robots: { index: false, follow: false },
  description:
    "An interactive, step-by-step visual system security course. Trace how attacks travel through trust boundaries, from networks to AppSec and AI/LLM agent defense.",
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
};

export default function AcademyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        backgroundColor: "var(--paper)",
        color: "var(--ink)",
        colorScheme: "light",
        width: "100%",
        minHeight: "100dvh",
        isolation: "isolate",
      }}
      className="academy-shell antialiased"
    >
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="editorial-header">
        <div className="editorial-container academy-mast">
          <Link className="aw-brand" href="/academy">
            <span className="editorial-wordmark"><span aria-hidden="true">RW</span> drWinner Academy</span>
          </Link>
          <Link className="editorial-cv" href="/academy/access">Access <span aria-hidden="true">↗</span></Link>
        </div>
      </header>
      {children}
      <footer className="editorial-footer">
        <div className="editorial-container academy-mast">
          <Link href="/academy#program">Program</Link>
          <Link href="/academy#admission">Enrollment</Link>
          <a href="#main">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
