import { EditorialFooter, EditorialHeader } from "@/components/site/EditorialNavigation";

import { PortfolioAnalytics } from "@/components/site/PortfolioAnalytics";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="editorial-public cinematic-portfolio studio-layout">
      <a href="#main" className="skip-link">Skip to content</a>
      <EditorialHeader />
      <main id="main" tabIndex={-1} className="grow focus:outline-none">
        {children}
      </main>
      <EditorialFooter />
      {process.env.VERCEL ? <PortfolioAnalytics /> : null}
    </div>
  );
}
