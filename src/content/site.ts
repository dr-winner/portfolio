export const site = {
  name: "Richard Winner Duvor",
  handle: "dr-winner",
  headline: "Application Security",
  headlineSub: "Web & API Pentesting",
  shortTitle: "Richard · Application Security & Pentesting",
  availability:
    "Open to application/product security and pentesting roles, plus freelance work.",
  availabilityShort: "Open to security roles and freelance projects.",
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
export const portfolioSubline = "I pentest web apps and APIs and understand how they’re built. Open to security roles and freelance security or Next.js/Supabase projects.";
export const portfolioMetaTitle = `${site.name} | Application Security & Web/API Pentesting`;
export const portfolioMetaDescription = "Application security engineer open to application security, product security and pentesting roles. Freelance web/API testing and Next.js/Supabase projects.";
export const sampleDeliverableHref = "/work/healthcare-portal-pentest-lab#sample-deliverable";
