import { site } from "./site";

export const contactTopics = [
  {
    title: "Hiring for a role",
    detail: "Application security, product security, or AI/LLM security roles.",
    action: "Draft a hiring email",
    subject: "AppSec role inquiry",
    fields: ["Role and team:", "What the team is working on:", "Remote or onsite:", "Timeline:"],
  },
  {
    title: "Working together",
    detail: "A project involving web apps, APIs, or AI features.",
    action: "Draft a project email",
    subject: "Security project inquiry",
    fields: ["What you’re building:", "What you’d like to discuss:", "Timeline:"],
  },
  {
    title: "Discussing the work",
    detail: "A question about a case study, a lab, or how I approached a problem.",
    action: "Draft a question",
    subject: "Question about your portfolio",
    fields: ["Case study or project:", "My question:"],
  },
] as const;

export function draftHref(subject: string, fields: readonly string[]) {
  const body = ["Hi Richard,", "", ...fields, "", "Thanks,"].join("\r\n");
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
