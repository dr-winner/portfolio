export const site = {
  name: "Richard Winner Duvor",
  handle: "dr-winner",
  headline: "Application, AI & Cloud Security Engineer",
  headlineSub: "Web & API Pentesting",
  shortTitle: "Richard · Application, AI & Cloud Security",
  availability:
    "Open to application security, AI security, cloud security and pentesting roles, remote or in Accra.",
  availabilityShort: "Open to security engineering and pentesting roles.",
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

export const portfolioHeadline = ["Application, AI", "& Cloud Security", "Engineer"] as const;
export const portfolioSubline = "I test web apps, APIs, AI agents and AWS environments for the bugs that leak data, then work out the fix in code. Open to security engineering and pentesting roles.";
export const portfolioMetaTitle = `${site.name} | Application, AI & Cloud Security Engineer`;
export const portfolioMetaDescription = "I test web apps, APIs, AI agents and AWS environments for the bugs that leak data, then work out the fix in code. Open to security engineering and pentesting roles.";
export const sampleDeliverableHref = "/work/healthcare-portal-pentest-lab#sample-deliverable";
