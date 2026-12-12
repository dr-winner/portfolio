import { Contours } from "@/components/site/Contours";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { CopyButton } from "@/components/site/CopyButton";
import "../tool-pages.css";
import { site } from "@/content/site";

export const metadata = pageMetadata("security", "The full response security headers of this site, what each one protects against, and how to report a security issue.");

/* Mirrors what the server actually sends (section 5.6): the live CSP with
   the per-request nonce standing in as a rotating value, plus the static
   protection headers and the HSTS line the public host emits. */
function headersSnippet(): string {
  return `content-security-policy:
  default-src 'self';
  script-src 'self' 'nonce-rotates-per-request' 'strict-dynamic';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:;
  font-src 'self';
  connect-src 'self' https://vitals.vercel-insights.com;
  media-src 'self';
  object-src 'none';
  base-uri 'none';
  form-action 'self';
  frame-ancestors 'none';
  frame-src 'none';
  worker-src 'self' blob:;
  manifest-src 'self';
  upgrade-insecure-requests
strict-transport-security: max-age=63072000; includeSubDomains; preload
x-content-type-options: nosniff
x-frame-options: DENY
referrer-policy: strict-origin-when-cross-origin
cross-origin-opener-policy: same-origin
cross-origin-resource-policy: same-origin
x-dns-prefetch-control: off
permissions-policy: camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=(), usb=(), interest-cohort=()`;
}

const protections: { label: string; text: string }[] = [
  {
    label: "Content Security Policy",
    text: "Every HTML response carries a fresh nonce for this request only, with strict-dynamic as the base. Inline styles are the only wildcard, and unknown scripts are refused before they download.",
  },
  {
    label: "Transport security",
    text: "The public host is HTTPS only. HSTS with a two-year max age, subdomains included and preload eligible, so downgrade attempts fail instead of resolving.",
  },
  {
    label: "Framing and isolation",
    text: "DENY framing stops clickjacking, COOP confines the site in its own browsing context, and CORP refuses cross-site reads of its resources.",
  },
  {
    label: "Content sniffing and referrers",
    text: "nosniff stops MIME confusion, and strict-origin-when-cross-origin keeps outbound referrers at origin level, stripping paths and queries.",
  },
  {
    label: "Content and access",
    text: "Portfolio content lives in Git. The Academy stores access requests separately and requires a signed session for member and administration pages.",
  },
];

export default function SecurityPage() {
  return (
    <div className="tool-page security-review">
      <header className="tool-masthead portfolio-surface" data-enter="">
        <Contours />
        <div className="editorial-container tool-masthead-grid">
          <div>
            <p className="tool-eyebrow">Portfolio / Security notes</p>
            <h1>How this site <em>is secured.</em></h1>
            <p className="tool-deck">Review the production page headers, see how they protect visitors and report a security issue.</p>
          </div>
          <div className="tool-docket">
            <p className="tool-eyebrow">Surface / This website</p>
            <ol>
              <li><a href="#headers"><span>01</span> View response headers</a></li>
              <li><a href="#protections"><span>02</span> Read the control notes</a></li>
              <li><a href="#report"><span>03</span> Report a finding</a></li>
            </ol>
          </div>
        </div>
      </header>

      <div className="editorial-container tool-content">
        <section id="headers" className="tool-section tool-headers">
          <div>
            <p className="tool-eyebrow">01 / Response</p>
            <h2>Production headers.</h2>
            <p>The nonce is regenerated per request. The placeholder below stands in for that rotating value.</p>
          </div>
          <div className="tool-code">
            <div className="tool-code-head">
              <span className="tool-eyebrow">HTTP response / Security</span>
              <CopyButton value={headersSnippet()} />
            </div>
            <pre tabIndex={0} aria-label="Security response headers"><code>{headersSnippet()}</code></pre>
          </div>
        </section>

        <section id="protections" className="tool-section">
          <p className="tool-eyebrow">02 / Controls</p>
          <h2>How the controls work.</h2>
          <dl className="tool-controls">
            {protections.map((item, index) => (
              <div key={item.label}>
                <span className="tool-eyebrow" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <dt>{item.label}</dt><dd>{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="report" className="tool-section tool-banner">
          <div>
            <p className="tool-eyebrow">03 / Responsible disclosure</p>
            <h2>Report an issue.</h2>
            <p>Please don’t run scanners, disrupt the site, or access data that isn’t yours. I’ll reply and can credit you if you’d like.</p>
          </div>
          <div className="tool-actions">
            <a className="tool-primary" href={`mailto:${site.email}`}>Email a finding <span aria-hidden="true">↗</span></a>
            <Link href="/.well-known/security.txt">Read security.txt <span aria-hidden="true">↗</span></Link>
          </div>
        </section>
      </div>
    </div>
  );
}
