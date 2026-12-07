import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { academyDestination } from "@/lib/academy-access";
import { academyEmailSettings } from "@/lib/academy-email";
import { AcademyOpenForm } from "./form";
import "../academy-welcome.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Open the Academy", referrer: "same-origin", robots: { index: false, follow: false } };

export default async function AcademyOpen({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  if (!academyEmailSettings()) redirect("/academy/access");
  const { next, error } = await searchParams;
  const destination = academyDestination(next);
  return (
    <main className="academy-welcome" id="main">
      <div className="aw-wrap aw-access-page">
        <section className="aw-access">
          <h1 className="aw-access-title">Open the Academy</h1>
          {error ? <p role="alert">{error === "unavailable" ? "Sign-in is temporarily unavailable. Try again shortly." : "This link has expired or already been used."}</p> : <AcademyOpenForm destination={destination} />}
          <noscript>Turn on JavaScript to open your private sign-in link.</noscript>
          <Link className="aw-text-link" href={`/academy/access?next=${destination}`}>Request a new sign-in link</Link>
        </section>
      </div>
    </main>
  );
}
