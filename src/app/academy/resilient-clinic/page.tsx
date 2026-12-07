import type { Metadata } from "next";
import Link from "next/link";
import { ResilientClinic } from "@/components/academy/ResilientClinic";
import { EditorialFooter, EditorialHeader } from "@/components/site/EditorialNavigation";

export const metadata: Metadata = {
  title: "The Resilient Clinic · Security Design",
  description: "Decide what a fictional clinic can keep doing offline and which workflows must wait for current authorization.",
  alternates: { canonical: "/academy/resilient-clinic" },
};

export default function ResilientClinicPage() {
  return (
    <div className="ac-clinic-page">
      <EditorialHeader />
      <main id="main" tabIndex={-1} className="clinic-main">
        <div className="clinic-hero">
          <div className="ac-width clinic-hero__layout">
            <div>
              <Link href="/academy" className="clinic-back">← Academy</Link>
              <p className="ac-kicker"><span /> Design exercise / 01</p>
              <h1 id="clinic-title">The Resilient<br /><em>Clinic.</em></h1>
              <p>It’s Monday morning at a fictional clinic. The internet drops halfway through check-in. A receptionist has moved to a different team, and the appointment assistant is asking to open a record. What should keep working?</p>
            </div>
            <div className="clinic-brief">
              <p>Scenario brief</p>
              <dl>
                <div><dt>Connection</dt><dd><span /> Offline</dd></div>
                <div><dt>Access decisions</dt><dd>Not current</dd></div>
                <div><dt>Task</dt><dd>3 design decisions</dd></div>
              </dl>
              <p>Fictional clinic. No live actions.</p>
            </div>
          </div>
        </div>
        <ResilientClinic />
      </main>
      <EditorialFooter />
    </div>
  );
}
