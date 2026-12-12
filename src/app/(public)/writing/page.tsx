import { pageMetadata } from "@/lib/page-metadata";
import { notFound } from "next/navigation";
import { WritingIndex } from "@/components/site/WritingIndex";
import { hasPublishedWriteups } from "@/content/writeups";
import "./writing.css";

export const metadata = pageMetadata("writing", "Security field notes by Richard Winner Duvor, including browser behavior, application security and evidence from independent labs.");

export default function WritingPage() {
  if (!hasPublishedWriteups()) notFound();
  return <WritingIndex />;
}
