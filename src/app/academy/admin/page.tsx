import { Contours } from "@/components/site/Contours";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { academyAdminCookie, readAcademyAdminConfig, verifyAcademyAdminSession } from "@/lib/academy-admin";
import { isAcademyDatabaseConfigured, listAcademyRequests } from "@/lib/academy-waitlist-db";
import { academyEmailSettings } from "@/lib/academy-email";
import { AcademyAdminQueue } from "./queue";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Academy Admin",
  robots: { index: false, follow: false },
  referrer: "same-origin",
};

type AdminPageProps = { searchParams: Promise<{ error?: string | string[] }> };

export default async function AcademyAdmin({ searchParams }: AdminPageProps) {
  const store = await cookies();
  const authorized = verifyAcademyAdminSession(readAcademyAdminConfig(), store.get(academyAdminCookie)?.value);
  const emailLinks = Boolean(academyEmailSettings());
  const params = await searchParams;

  let rows: Awaited<ReturnType<typeof listAcademyRequests>> | null = null;
  if (authorized && isAcademyDatabaseConfigured()) {
    try {
      rows = await listAcademyRequests();
    } catch {
      rows = null;
    }
  }

  return (
    <main id="main" tabIndex={-1} className="portfolio-surface grow py-10 text-[#15182a] sm:py-16">
      <Contours />
      <div className="editorial-container">
        <Link
          href="/academy"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#213fdd] underline underline-offset-4"
        >
          ← Academy
        </Link>
        <header className="academy-admin-head mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#151d52] p-5 text-white sm:p-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#c6d5ff]">Owner workspace</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Academy admin</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#dce5ff]">
              {authorized
                ? emailLinks
                  ? "Review requests, email sign-in links, and revoke access from one place."
                  : "Review applications, issue access codes, and revoke access from one place."
                : "Sign in with your admin access code."}
            </p>
          </div>
          {authorized && (
            <form action="/academy/admin/sign-out" method="post">
              <button
                className="min-h-11 rounded-lg border border-[#a2b5ff] px-4 text-sm font-semibold hover:bg-[#283574]"
                type="submit"
              >
                Sign out
              </button>
            </form>
          )}
        </header>

        {!authorized ? (
          <form
            action="/academy/admin/sign-in"
            method="post"
            className="mt-6 max-w-lg space-y-4 rounded-xl border border-[#cdd4ed] bg-white p-6"
          >
            <label htmlFor="academy-admin-code" className="block text-sm font-semibold">
              Admin access code
            </label>
            <input
              id="academy-admin-code"
              required
              minLength={43}
              maxLength={43}
              autoComplete="current-password"
              spellCheck={false}
              type="password"
              name="code"
              className="min-h-11 w-full rounded-lg border border-[#858fb1] px-3"
            />
            {params.error === "invalid" && (
              <p role="alert" className="text-sm text-[#8b271a]">
                That code wasn’t accepted.
              </p>
            )}
            <button className="min-h-11 rounded-lg bg-[#213fdd] px-4 text-sm font-semibold text-white" type="submit">
              Sign in
            </button>
          </form>
        ) : rows === null ? (
          <p role="status" className="mt-6 rounded-xl border border-[#cdd4ed] bg-white p-5 text-sm">
            The waitlist is unavailable right now. Try again shortly.
          </p>
        ) : (
          <AcademyAdminQueue initialRequests={rows} emailLinks={emailLinks} />
        )}
      </div>
    </main>
  );
}
