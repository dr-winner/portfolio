import type { Metadata } from "next";
import Link from "next/link";
import { ResilientClinic } from "@/components/academy/ResilientClinic";

export const metadata: Metadata = {
  title: "The Resilient Clinic · Security Design",
  description: "Decide what a fictional clinic can keep doing offline and which workflows must wait for current authorization.",
  alternates: { canonical: "/academy/resilient-clinic" },
};

export default function ResilientClinicPage() {
  return (
    <main className="min-h-dvh">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
        <Link href="/academy" className="text-sm font-semibold text-[#213fdd] underline underline-offset-4">
          ← Back to Academy
        </Link>
        <div className="mt-8">
          <ResilientClinic />
        </div>
      </div>
    </main>
  );
}
