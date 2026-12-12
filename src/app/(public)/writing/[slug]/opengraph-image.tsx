import { shareImage } from "@/components/site/ShareImage";
import { getPublishedWriteup } from "@/content/writeups";
import { notFound } from "next/navigation";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getPublishedWriteup(slug);
  if (!item) notFound();
  return shareImage(item.title, "Writing");
}
