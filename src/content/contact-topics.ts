import { site } from "./site";

export const contactTopics = [
  {
    title: "Hiring for a security role",
    detail: "Discuss a full-time or contract role in application security, AI/LLM security, cloud security or penetration testing.",
    action: "Draft a security hiring inquiry",
    subject: "Security role opportunity for Richard",
    fields: ["Role and company:", "Full-time or contract:", "Role link or team context:", "Hiring timeline:"],
  },
  {
    title: "Security test for my app",
    detail: "Scope a web, API or AI feature security review with a CVSS v3.1 report and retest.",
    action: "Draft a security review brief",
    subject: "Web, API or AI feature security review",
    fields: ["Web app, API or AI feature:", "What needs testing:", "Who can authorise testing:", "Timeline:"],
  },
  {
    title: "Other",
    detail: "Want to compare notes on appsec, LLM security or AWS? Send a short message.",
    action: "Draft a general inquiry",
    subject: "General inquiry for Richard",
    fields: ["What you’d like to discuss:", "What you need from me:"],
  },
] as const;

export function draftHref(subject: string, fields: readonly string[]) {
  const body = ["Hi Richard,", "", ...fields, "", "Thanks,"].join("\r\n");
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
