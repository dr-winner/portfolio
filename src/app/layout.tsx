import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import "./editorial.css";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "@/config/site";
import { profile } from "@/content/profile";

/* ─── Site constants ──────────────────────────────────────────────────────── */

const url = SITE_URL;
const ogImage = `${url}/opengraph-image`;
const xHandle = new URL(profile.socials.x).pathname.split("/").filter(Boolean)[0];

/* ─── Metadata ────────────────────────────────────────────────────────────── */

export const metadata: Metadata = {
  metadataBase: new URL(url),
  generator: "Next.js",

  title: {
    default: `${profile.name} | ${profile.headline}`,
    template: `%s | ${profile.name}`,
  },
  description:
    "Application security. Web, API and AI/LLM app security, a training-lab pentest and AWS detection as code. Case studies and CV.",

  authors: [{ name: profile.name }],
  creator: profile.name,
  category: "technology",

  alternates: {
    canonical: url,
  },

  openGraph: {
    type: "website",
    url,
    title: `${profile.name} | ${profile.headline}`,
    description:
      "Application security. Web, API and AI/LLM app security, a training-lab pentest and AWS detection as code. Case studies and CV.",
    siteName: profile.name,
    locale: "en_GH",
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: `${profile.name} | ${profile.headline}`,
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: `${profile.name} | ${profile.headline}`,
    description:
      "Application security. Web, API and AI/LLM app security, a training-lab pentest and AWS detection as code. Case studies and CV.",
    creator: `@${xHandle}`,
    images: [ogImage],
  },

  robots: { index: true, follow: true },

  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },

  other: {
    classification: "Portfolio / Personal",
    "format-detection": "telephone=no",
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": profile.name,
  },
};

/* ─── Viewport ────────────────────────────────────────────────────────────── */

export const viewport: Viewport = {
  themeColor: "#f6f5f0",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/* ─── Root layout ─────────────────────────────────────────────────────────── */

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // The policy and framework scripts must share a fresh nonce on every request.
  await connection();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      style={{ ["--font-sans" as string]: "var(--font-geist-sans)", ["--font-mono" as string]: "var(--font-geist-mono)", ["--font-display" as string]: "var(--font-geist-sans)" }}
    >
      <body className="font-sans antialiased overflow-x-clip">
        {children}
        {/* Vercel Analytics only where the edge actually serves its script:
            locally the 404 fetch painted console errors (bp audit). */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
