import { shareImage } from "@/components/site/ShareImage";
import { getWork } from "@/content/work";
import { notFound } from "next/navigation";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getWork(slug);
  if (!item) notFound();
  return shareImage(item.title, "Project");
}
