import type { Metadata } from "next";
import "./academy-theme.css";
import "./academy-editorial.css";

export const metadata: Metadata = {
  title: "Security Design · Interactive System Security & AI Architecture",
  description:
    "An interactive, step-by-step visual system security course. Trace how attacks travel through trust boundaries, from networks to AppSec and AI/LLM agent defense.",
  alternates: { canonical: "/academy" },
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
        overflow: "hidden",
        isolation: "isolate",
      }}
      className="academy-shell antialiased"
    >
      {children}
    </div>
  );
}
