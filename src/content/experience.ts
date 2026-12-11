export type TimelineEntry = {
  group: "security" | "work" | "community";
  period: string;
  title: string;
  org: string;
  description: string;
  tags: string[];
  current?: boolean;
};

/* Security and community dates follow the CV; Synchora appears only in the About timeline. */
export const experience: TimelineEntry[] = [
  {
    group: "security",
    period: "Nov 2026 to present",
    title: "Volunteer Cybersecurity Researcher",
    org: "Axivex Limited",
    description: "Contribute to security research aligned with the company's scope as part of a volunteer research team.",
    tags: [],
    current: true,
  },
  {
    group: "security",
    period: "Sep 2026 to Oct 2026",
    title: "Cybersecurity Intern, Ethical Hacking and SOC tracks",
    org: "TechBiz Security",
    description:
      "Completed parallel six-week tracks covering web and network penetration testing, exploitation, SIEM and log analysis, alert triage, threat detection and incident response. Produced security assessment reports as part of the program.",
    tags: ["Web application testing", "SIEM"],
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
    group: "work",
    period: "Aug 2025 to present",
    title: "Co-Founder and Frontend Engineer",
    org: "Synchora Health, Accra",
    description:
      "Build the React and TypeScript frontend of an offline-first web app for community healthcare workers, including the role checks that decide which staff reach which screens. Admin and worker roles are kept to their own dashboard routes, and form and query inputs are validated with schemas before they are sent on. It is where I learned to look at access control from the builder's side: hiding a screen in the UI is not the same as enforcing access on the server.",
    tags: ["Role-based access", "Input validation", "Offline-first"],
    current: true,
  },
  {
    group: "community",
    period: "Feb 2024 to Dec 2024",
    title: "Regional Ambassador",
    org: "ICP Ghana (Internet Computer)",
    description:
      "Led technical sessions on application security, smart contract security and backend architecture across six Ghanaian universities.",
    tags: ["Community"],
  },
];
