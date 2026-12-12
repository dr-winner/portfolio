export type Writeup = {
  slug: string;
  title: string;
  draft: boolean;
  caseSlug?: string;
  date?: string;
  description?: string;
};

export type PublishedWriteup = Writeup & {
  draft: false;
  date: string;
  description: string;
};

/** Drafts stay unpublished until Richard writes them. One published post turns the section on. */
export const writeups: Writeup[] = [
  {
    slug: "csp-img-src-redirect",
    title: "What img src self blocked, and what still reached the second origin",
    caseSlug: "csp-img-src-redirect-kit",
    draft: false,
    date: "2026-12-08",
    description:
      "I wanted to know a narrow thing. If a page sets CSP img src to 'self', and an image URL on that origin answers 302 to a second origin, does the browser still fetch that second origin?",
  },
  { slug: "how-this-site-is-secured", title: "How this site is secured", draft: true },
  { slug: "idor-access-control-portswigger", title: "IDOR and access control", draft: true },
  { slug: "username-enumeration-timing", title: "Username enumeration and timing", draft: true },
  { slug: "sqli-login-bypass-explained", title: "SQL injection login bypass", draft: true },
  { slug: "ssrf-cloud-metadata", title: "SSRF and cloud metadata", draft: true },
  { slug: "llm-excessive-agency-portswigger", title: "Excessive agency in LLM tools", draft: true },
  {
    slug: "the-frontend-is-not-an-authorization-layer",
    title: "The frontend is not an authorization layer",
    draft: true,
  },
];

export function publishedWriteups(): PublishedWriteup[] {
  return writeups.filter((item): item is PublishedWriteup => item.draft === false && Boolean(item.date && item.description));
}

export function hasPublishedWriteups() {
  return publishedWriteups().length > 0;
}

export function getPublishedWriteup(slug: string) {
  return publishedWriteups().find((item) => item.slug === slug);
}
