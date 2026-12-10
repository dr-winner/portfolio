export const site = {
  name: "Richard Winner Duvor",
  handle: "dr-winner",
  headline: "Freelance Web & API Security",
  headlineSub: "Next.js / Supabase Builds & Fixes",
  shortTitle: "Richard · Freelance Security & Development",
  availability:
    "Available for freelance security testing and Next.js/Supabase work.",
  availabilityShort: "Available for freelance projects.",
  email: "duvorrichardwinner@gmail.com",
  emailSubject: "Freelance project inquiry",
  url: "https://duvorrichardwinner.me",
  links: {
    github: "https://github.com/dr-winner",
    linkedin: "https://www.linkedin.com/in/richard-winner-duvor/",
    x: "https://x.com/dr_winner6",
  },
  flags: {
    SHOW_TESTIMONIALS: false,
    SHOW_MEDIUM: false,
    SHOW_TIKTOK: false,
    SHOW_SOURCE_LINK: false,
  },
} as const;

export const mailto = `mailto:${site.email}?subject=${encodeURIComponent(site.emailSubject)}`;

export const cvHref = "/cv.pdf";
export const cvDownloadName = "Richard-Winner-Duvor-AppSec-CV.pdf";

export const freelanceHeadline = "Web & API pentests + Next.js / Supabase builds and bug fixes";
export const freelanceSubline = "I find access-control, auth and injection flaws and hand you CVSS-rated fixes. I also build and debug Next.js + Postgres apps.";
export const freelanceMetaTitle = `${site.name} | Freelance Web & API Pentests, Next.js & Supabase`;
export const freelanceMetaDescription = "Freelance web and API security testing with CVSS v3.1 reports and retests, plus Next.js and Supabase builds, debugging, and fixes.";
export const sampleDeliverableHref = "/work/healthcare-portal-pentest-lab#sample-deliverable";
