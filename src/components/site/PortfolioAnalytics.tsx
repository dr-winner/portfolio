"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/next";

// Protect Academy URLs after a client-side transition from the portfolio:
// the provider's script can outlive the mounted Analytics component.
function isAcademyPath(pathname: string) {
  return pathname === "/academy" || pathname.startsWith("/academy/");
}

const onlyPortfolio: BeforeSend = (event) => {
  try {
    const { pathname } = new URL(event.url, window.location.href);
    return isAcademyPath(window.location.pathname) || isAcademyPath(pathname) ? null : event;
  } catch {
    return null;
  }
};

export function PortfolioAnalytics() {
  return <Analytics beforeSend={onlyPortfolio} />;
}
