import type { ReactNode } from "react";
import { PortfolioAnalytics } from "@/components/site/PortfolioAnalytics";

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      {process.env.VERCEL ? <PortfolioAnalytics /> : null}
    </>
  );
}
