import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WritingIndex } from "@/components/site/WritingIndex";
import { hasPublishedWriteups } from "@/content/writeups";
import "../writing/writing.css";

export const metadata: Metadata = {
  title: "Writing",
  description: "Writing by Richard Winner Duvor.",
  alternates: { canonical: "/writing" },
};

export default function WriteupsPage() {
  if (!hasPublishedWriteups()) notFound();
  return <WritingIndex />;
}
