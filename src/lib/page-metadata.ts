import type { Metadata } from "next";
import { SITE_URL } from "@/config/site";
import { site } from "@/content/site";

export const pageTitles = {
  work: "Security work",
  about: "About Richard",
  writing: "Security field notes",
  contact: "Work with me",
  security: "How this site is secured",
  "release-room": "The 17:42 Release",
  "merge-room": "The Merge Room",
  academy: "Application Security Academy",
} as const;

export function pageMetadata(key: keyof typeof pageTitles, description: string): Metadata {
  const title = pageTitles[key];
  const url = new URL("/" + key, SITE_URL).href;
  const images = [
    { url: new URL("/share/" + key + "/opengraph-image", SITE_URL).href, width: 1200, height: 630, alt: title },
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: site.name, title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
