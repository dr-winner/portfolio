import { portfolioSubline, site } from "./site";

export const profile = {
  name: "Richard Winner Duvor",
  handle: "dr-winner",
  initials: "RW",
  headline: site.headline,
  headlineSub: site.headlineSub,
  role: "Application Security and Web/API Pentesting",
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
    "I’m Richard Winner Duvor. I test web apps and APIs, and I take on freelance security testing and Next.js/Supabase projects.",
    "During my NetworkWalks internship I assessed a simulated healthcare portal in an authorised training lab and produced a CVSS v3.1 report with remediation recommendations.",
    "My development work covers role-aware interfaces, authentication, Postgres-backed workflows and server-side payment verification.",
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
