import { portfolioSubline, site } from "./site";

export const profile = {
  name: "Richard Winner Duvor",
  handle: "dr-winner",
  initials: "RW",
  headline: site.headline,
  headlineSub: site.headlineSub,
  role: site.headline,
  tagline: portfolioSubline,
  timezone: "GMT+0",
  email: site.email,
  emailSubject: site.emailSubject,
  availability: {
    status: "available",
    label: site.availability,
    short: site.availabilityShort,
  },
  bio: [
    "I test web apps, APIs, AI agents and AWS environments for the bugs that leak data, then work out the fix in code. Open to security engineering and pentesting roles.",
    "During my NetworkWalks internship I assessed a simulated healthcare portal in an authorised training lab and produced a CVSS v3.1 report with remediation recommendations.",
    "My independent labs cover AI agent authorisation and detection as code for AWS.",
  ],
  education: {
    degree: "BSc Information Technology Management",
    school: "University of Professional Studies (UPSA)",
    period: "2022 to 2025",
  },
  showTestimonials: false,
  showMedium: false,
  showTiktok: false,
  socials: {
    github: "https://github.com/dr-winner",
    linkedin: "https://www.linkedin.com/in/richard-winner-duvor/",
    x: "https://x.com/dr_winner6",
    medium: "https://medium.com/@drwinner",
    tiktok: "https://www.tiktok.com/@.drwinner",
  },
} as const;
