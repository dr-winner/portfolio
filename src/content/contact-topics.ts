import { site } from "./site";

export const contactTopics = [
  {
    title: "Hiring for a security role",
    detail: "Discuss a full-time or contract role in application security, product security, or pentesting.",
    action: "Draft a security hiring inquiry",
    subject: "Security role opportunity for Richard",
    fields: ["Role and company:", "Full-time or contract:", "Role link or team context:", "Hiring timeline:"],
  },
  {
    title: "Security test for my app",
    detail: "Scope a web or API pentest with a CVSS v3.1 report and a retest.",
    action: "Draft a security review brief",
    subject: "Freelance web or API security review",
    fields: ["App or API:", "What needs testing:", "Who can authorise testing:", "Timeline:"],
  },
  {
    title: "Build or fix an app (freelance)",
    detail: "Get help with a new feature, a bug, or an integration in a Next.js or Supabase app.",
    action: "Draft a build or fix brief",
    subject: "Freelance Next.js / Supabase build or fix",
    fields: ["What you need built or fixed:", "What exists and which stack you use:", "Expected result:", "Timeline:"],
  },
  {
    title: "Other",
    detail: "Have something else in mind? Send a short note with the context.",
    action: "Draft a general inquiry",
    subject: "General inquiry for Richard",
    fields: ["What you’d like to discuss:", "What you need from me:"],
  },
] as const;

export function draftHref(subject: string, fields: readonly string[]) {
  const body = ["Hi Richard,", "", ...fields, "", "Thanks,"].join("\r\n");
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
