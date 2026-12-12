import { Contours } from "@/components/site/Contours";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { redirect } from "next/navigation";
import { academyEmailSettings } from "@/lib/academy-email";
import { academyWaitlistReady } from "@/lib/academy-enrollment";
import { hasAcademySession } from "@/lib/academy-member";
import "./academy-welcome.css";

export const metadata = {
  robots: { index: true, follow: true },
  ...pageMetadata(
    "academy",
    "Start with a month of beginner cybersecurity, then learn application security through guided lab work on web apps, APIs, and AI features.",
  ),
};

const program = [
  {
    stage: "Month 1",
    title: "Cybersecurity foundations",
    detail:
      "Start at beginner level. Learn how networks, systems, and user accounts fit together, what can go wrong, and how basic security controls help.",
  },
  {
    stage: "After month 1",
    title: "Application Security",
    detail:
      "Focus on web and API security. Use authorized penetration testing to check defenses and recommend fixes, then apply those skills to AI and machine learning features, including LLMs.",
  },
];

const defaultAccessSteps = [
  { title: "Enter your email", detail: "Send a request to join." },
  { title: "Wait for approval", detail: "Richard reviews each request before granting access." },
  { title: "Open the lab", detail: "Sign in and start with the first lesson." },
];

export default async function AcademyPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; request?: string }>;
}) {
  const params = await searchParams;
  // Keep old invite and exercise links working without bringing sign-in back here.
  if (params.next === "studio" || params.next === "clinic") {
    const next = new URLSearchParams({ next: params.next });
    if (typeof params.error === "string") next.set("error", params.error);
    if (typeof params.request === "string") next.set("request", params.request);
    redirect(`/academy/access?${next}`);
  }

  const signedIn = await hasAcademySession();
  const enrollmentOpen = academyWaitlistReady();
  const emailSignIn = Boolean(academyEmailSettings());
  const accessSteps = emailSignIn
    ? [
        { title: "Enter your email", detail: "Send a request to join." },
        { title: "Wait for approval", detail: "Once Richard approves you, the Academy emails a private sign-in link." },
        { title: "Open the lab", detail: "Use the link in your inbox to sign in and start learning." },
      ]
    : defaultAccessSteps;

  return (
    <div className="academy-welcome">
      <main id="main" tabIndex={-1}>
        <section className="portfolio-surface" data-enter="" aria-labelledby="academy-title">
          <Contours />
          <div className="editorial-container aw-intro">
            <div className="aw-intro-copy">
              <p className="aw-note">Application Security program</p>
              <h1 id="academy-title">
                Think like an <em>AppSec engineer.</em>
              </h1>
              <p className="aw-deck">
                Start with a month of cybersecurity basics. Then learn to spot risks and design fixes for web apps,
                APIs, and AI features. One program, from your first lesson to hands-on practice.
              </p>
              {signedIn ? (
                <a className="aw-button" href="/academy/studio">
                  Open the lab <span aria-hidden="true">↗</span>
                </a>
              ) : enrollmentOpen ? (
                <a className="aw-button" href="/academy/access">
                  Get started <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <a className="aw-button" href="#program">
                  Explore the program <span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
            <nav className="ac-map" aria-label="Academy navigation">
              <div className="ac-map__heading">Application Security Academy</div>
              <ol>
                {[
                  ["#program", "Explore the program", "Foundations and application security"],
                  ["#admission", "How access works", "From your request to your first lesson"],
                  [
                    signedIn ? "/academy/studio" : "/academy/access",
                    signedIn ? "Member studio" : "Academy access",
                    signedIn ? "Continue your lessons" : "Check enrollment or sign in",
                  ],
                ].map(([href, title, detail], i) => (
                  <li key={href}>
                    <span className="ac-map__number" aria-hidden="true">
                      0{i + 1}
                    </span>
                    <div>
                      <Link href={href}>
                        <strong>{title} →</strong>
                      </Link>
                      <p>{detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </section>
        <section
          className="editorial-container aw-practice aw-program"
          id="program"
          tabIndex={-1}
          aria-labelledby="practice-title"
        >
          <h2 id="practice-title">One program, two stages</h2>
          <ol role="list">
            {program.map(({ stage, title, detail }) => (
              <li key={stage}>
                <p className="aw-phase">{stage}</p>
                <h3>{title}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
          <div className="aw-lab">
            <h3>The Academy is your practice lab.</h3>
            <p>
              Work through visual lessons and simulated security decisions based on real-world problems. Learn at your
              own pace, without needing to attend a live class.
            </p>
          </div>
        </section>
        <section
          id="admission"
          className="editorial-container aw-practice aw-admission"
          aria-labelledby="admission-title"
        >
          <h2 id="admission-title">{enrollmentOpen ? "How access works" : "When enrollment opens"}</h2>
          {!enrollmentOpen && <p className="aw-enrollment-note">Enrollment isn’t open yet.</p>}
          <ol role="list">
            {accessSteps.map(({ title, detail }, i) => (
              <li key={title}>
                <span className="aw-step" aria-hidden="true">
                  0{i + 1}
                </span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
