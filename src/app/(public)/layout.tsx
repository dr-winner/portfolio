import { EditorialFooter, EditorialHeader } from "@/components/site/EditorialNavigation";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="editorial-public">
      <a href="#main" className="skip-link">Skip to content</a>
      <EditorialHeader />
      <main id="main" tabIndex={-1} className="grow focus:outline-none">
        {children}
      </main>
      <EditorialFooter />
    </div>
  );
}
