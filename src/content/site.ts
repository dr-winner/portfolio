export const site = {
  name: "Richard Winner Duvor",
  handle: "dr-winner",
  headline: "Application Security",
  headlineSub: "Next.js / Postgres Development",
  shortTitle: "Richard · Application Security & Development",
  availability:
    "Open to application/product security roles and freelance security testing or Next.js/Supabase work.",
  availabilityShort: "Open to roles and freelance projects.",
  email: "duvorrichardwinner@gmail.com",
  emailSubject: "Work with Richard",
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

export const portfolioHeadline = "Application security engineer who also builds";
export const portfolioSubline = "I pentest web apps and APIs and ship Next.js + Postgres products. Available for security roles and freelance projects.";
export const portfolioMetaTitle = `${site.name} | Application Security & Next.js Development`;
export const portfolioMetaDescription = "Application security engineer testing web apps and APIs and building Next.js and Postgres products. Open to full-time or contract roles and freelance projects.";
export const sampleDeliverableHref = "/work/healthcare-portal-pentest-lab#sample-deliverable";
