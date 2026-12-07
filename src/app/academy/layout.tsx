import type { Metadata } from "next";
import Link from "next/link";
import "./academy-theme.css";
import "./academy-editorial.css";
import "./academy-shell.css";

export const metadata: Metadata = {
  title: "Application Security Academy",
  description: "A learning workspace for cybersecurity foundations, application security, and AI security.",
  alternates: { canonical: "/academy" },
  applicationName: "Application Security Academy",
  appleWebApp: { capable: true, title: "AppSec Academy" },
  classification: "Security education",
  manifest: null,
  openGraph: {
    title: "Application Security Academy",
    description: "A hands-on program in cybersecurity foundations and application security.",
    url: "/academy",
    siteName: "Application Security Academy",
    type: "website",
    images: [{ url: "/academy-social.png", width: 1200, height: 630, alt: "Application Security Academy" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Application Security Academy",
    description: "A hands-on program in cybersecurity foundations and application security.",
    images: ["/academy-social.png"],
  },
};

export default function AcademyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="academy-shell academy-app-shell antialiased">
      <a className="academy-shell-skip" href="#academy-content">Skip to Academy content</a>
      <header className="academy-masthead">
        <div className="academy-masthead__inner">
          <Link className="academy-masthead__brand" href="/academy">
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <path d="M16 7v5.2m0 7.6V25m-9-9h5.2m7.6 0H25" fill="none" stroke="#c9d6ff" strokeWidth="1.5" strokeLinecap="round" />
              <rect x="12.1" y="12.1" width="7.8" height="7.8" rx="1.6" fill="#f9faff" />
            </svg>
            <span><strong>Application Security</strong><small>Academy</small></span>
          </Link>
          <nav aria-label="Academy">
            <a href="/academy#program">Program</a>
            <Link className="academy-masthead__access" href="/academy/access">Learner access <span aria-hidden="true">↗</span></Link>
          </nav>
        </div>
      </header>
      <div className="academy-content" id="academy-content" tabIndex={-1}>
        {children}
      </div>
      <footer className="academy-app-footer">
        <div className="academy-masthead__inner"><span>Application Security Academy</span><Link href="/academy">Academy home ↑</Link></div>
      </footer>
    </div>
  );
}
