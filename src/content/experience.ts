export type TimelineEntry = {
  group: "security" | "community";
  period: string;
  title: string;
  org: string;
  description: string;
  tags: string[];
  current?: boolean;
};

/* Titles, employers and dates follow public/cv.pdf. Descriptions highlight security-relevant work. */
export const experience: TimelineEntry[] = [
  {
    group: "security",
    period: "Sep 2026 to present",
    title: "Cybersecurity Intern, Ethical Hacking and SOC tracks",
    org: "TechBiz Security",
    description:
      "Completes parallel six-week tracks covering web and network penetration testing, exploitation, SIEM and log analysis, alert triage, threat detection and incident response. Produces security assessment reports as part of the program.",
    tags: ["Web exploitation", "Privilege escalation", "SIEM"],
    current: true,
  },
  {
    group: "security",
    period: "Aug 2026 to Sep 2026",
    title: "Cybersecurity Intern",
    org: "NetworkWalks",
    description:
      "In an authorised NetworkWalks training lab, authored a CVSS v3.1 web pentest report, mapped findings to the OWASP Top 10 and followed PTES. Completed an authorised OSINT and network reconnaissance exercise and assessed lab-sample PDF protections.",
    tags: ["Web app testing", "SQL injection", "CVSS v3.1", "OWASP Top 10", "PTES"],
  },
  {
    group: "security",
    period: "Aug 2024 to Jan 2025",
    title: "Research Intern, LLM Operations",
    org: "DataMaker",
    description:
      "Evaluated large language model outputs for quality, logical reasoning and failure cases, and flagged inconsistencies. Labeled and sanitized training datasets.",
    tags: ["LLM evaluation"],
  },
  {
    group: "community",
    period: "Feb 2024 to Dec 2024",
    title: "Regional Ambassador",
    org: "ICP Ghana (Internet Computer)",
    description:
      "Led technical sessions on application security, smart contract security and backend architecture across eight Ghanaian universities.",
    tags: ["Community"],
  },
];
