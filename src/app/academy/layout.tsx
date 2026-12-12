import { EditorialHeader, EditorialFooter } from "@/components/site/EditorialNavigation";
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
      <EditorialHeader />
      {children}
      <EditorialFooter />
    </div>
  );
}
