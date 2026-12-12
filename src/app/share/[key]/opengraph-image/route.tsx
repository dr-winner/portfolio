import { pageTitles } from "@/lib/page-metadata";
import { shareImage } from "@/components/site/ShareImage";

export function generateStaticParams() {
  return Object.keys(pageTitles).map(key => ({ key }));
}

export const dynamicParams = false;
export const dynamic = "force-static";

export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!Object.hasOwn(pageTitles, key)) return new Response(null, { status: 404 });
  return shareImage(pageTitles[key as keyof typeof pageTitles], "Portfolio");
}
