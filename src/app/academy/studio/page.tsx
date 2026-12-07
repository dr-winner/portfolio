import type { Metadata } from "next";
import { AcademySignOut } from "@/components/academy/AcademySignOut";
import { requireAcademyMember } from "@/lib/academy-member";
import { AcademyStudio } from "@/components/academy/AcademyStudio";
import { EditorialFooter, EditorialHeader } from "@/components/site/EditorialNavigation";
import { academyChapters } from "@/content/academy-lessons";
import { practiceChallenges, cheatsheetSections, threatScenarios } from "@/content/academy-member-material";

const tracks = [
  { title: "Foundations", description: "Follow identities, requests, and trust boundaries." },
  { title: "Application security", description: "Understand where application controls belong." },
  { title: "AI & LLM defense", description: "Keep data access and tool calls within scope." },
];

export const metadata: Metadata = { title: "Member studio", robots: { index: false, follow: false } };

export default async function AcademyStudioPage() {
  await requireAcademyMember("studio");
  return (
    <div className="academy-directory">
      <EditorialHeader />
      <main id="main" tabIndex={-1}>
        <section className="ac-cover" aria-labelledby="academy-title">
          <div className="ac-width ac-cover__layout">
            <div className="ac-cover__copy">
              <p className="ac-kicker"><span /> drWinner / Academy</p>
              <h1 id="academy-title">Security<br /><em>by design.</em></h1>
              <p>Learn where trust breaks and how to design controls that hold. Step through a system, change your perspective, then see what a good defense looks like.</p>
              <div className="ac-actions">
                <a className="ac-link ac-link--primary" href="#academy-studio">Open the studio <span aria-hidden="true">↘</span></a>
                <a className="ac-link" href="/academy/resilient-clinic">Open the clinic exercise <span aria-hidden="true">↗</span></a>
                <AcademySignOut />
              </div>
            </div>

            <div className="ac-map" aria-label="The three Academy tracks">
              <div className="ac-map__heading"><span>Study map</span><span>{academyChapters.length} live tracks</span></div>
              <ol>
                {tracks.map(({title, description}, index) => (
                  <li key={title}>
                    <span className="ac-map__number">0{index + 1}</span>
                    <div><strong>{title}</strong><p>{description}</p></div>
                  </li>
                ))}
              </ol>
              <div className="ac-map__footer"><span className="ac-map__light" /> Private / approved students</div>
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
      <EditorialFooter />
    </div>
  );
}
