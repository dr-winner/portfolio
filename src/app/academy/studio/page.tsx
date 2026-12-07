import type { Metadata } from "next";
import { AcademySignOut } from "@/components/academy/AcademySignOut";
import { requireAcademyMember } from "@/lib/academy-member";
import { AcademyStudio } from "@/components/academy/AcademyStudio";
import { studioChapters as academyChapters } from "@/content/academy-studio-chapters";
import { practiceChallenges, cheatsheetSections, threatScenarios } from "@/content/academy-member-material";

const modules = [
  { title: "Foundations", description: "Follow identities, requests, and trust boundaries." },
  { title: "Application security", description: "Understand where application controls belong." },
  { title: "AI & LLM defense", description: "Keep data access and tool calls within scope." },
];

export const metadata: Metadata = { title: "Member studio", robots: { index: false, follow: false } };

export default async function AcademyStudioPage() {
  await requireAcademyMember("studio");
  return (
    <div className="academy-directory">
      <main id="main" tabIndex={-1}>
        <section className="ac-cover" aria-labelledby="academy-title">
          <div className="ac-width ac-cover__layout">
            <div className="ac-cover__copy">
              <p className="ac-kicker"><span /> drWinner / Academy</p>
              <h1 id="academy-title">Security<br /><em>by design.</em></h1>
              <p>One application security program, organized into three modules. Trace a boundary, design a control, and identify the evidence that would verify it.</p>
              <div className="ac-actions">
                <a className="ac-link ac-link--primary" href="#academy-studio">Open the studio <span aria-hidden="true">↘</span></a>
                <a className="ac-link" href="/academy/resilient-clinic">Open the clinic exercise <span aria-hidden="true">↗</span></a>
                <AcademySignOut />
              </div>
            </div>

            <div className="ac-map" aria-label="The three Academy modules">
              <div className="ac-map__heading"><span>Program map</span><span>{academyChapters.length} modules</span></div>
              <ol>
                {modules.map(({title, description}, index) => (
                  <li key={title}>
                    <span className="ac-map__number">0{index + 1}</span>
                    <div><strong>{title}</strong><p>{description}</p></div>
                  </li>
                ))}
              </ol>
              <div className="ac-map__footer"><span className="ac-map__light" /> Private / approved members</div>
            </div>
          </div>
        </section>

        <div className="ac-width ac-studio-heading" id="academy-studio" tabIndex={-1}>
          <div>
            <p className="ac-kicker"><span /> Interactive studio</p>
            <h2>Work through a system.</h2>
          </div>
          <p>Choose a lesson, follow its diagram, and use the step controls to move at your own pace.</p>
        </div>
        <AcademyStudio
          academyChapters={academyChapters}
          practiceChallenges={practiceChallenges}
          cheatsheetSections={cheatsheetSections}
          threatScenarios={threatScenarios}
        />
      </main>
    </div>
  );
}
