import { site } from "./site";

export const contactTopics = [
  {
    title: "Web or API security review",
    detail: "Scope a pentest for an app, API, or release. Get a CVSS v3.1 report and a retest.",
    action: "Draft a security review brief",
    subject: "Freelance web or API security review",
    fields: ["App or API:", "What needs testing:", "Who can authorise testing:", "Timeline:"],
  },
  {
    title: "Next.js / Supabase build",
    detail: "Discuss a new app or feature, including authentication, data, or deployment.",
    action: "Draft a build brief",
    subject: "Freelance Next.js / Supabase build",
    fields: ["What you’re building:", "What already exists:", "What the first release needs:", "Timeline:"],
  },
  {
    title: "Debug or fix an existing app",
    detail: "Get help with a bug, broken integration, or deployment issue in a Next.js or Postgres app.",
    action: "Draft a bug-fix brief",
    subject: "Freelance Next.js / Postgres bug fix",
    fields: ["What’s going wrong:", "Expected behaviour:", "Stack and environment:", "Timeline:"],
  },
] as const;

export function draftHref(subject: string, fields: readonly string[]) {
  const body = ["Hi Richard,", "", ...fields, "", "Thanks,"].join("\r\n");
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
