import "server-only";
import cspImgSrcRedirect from "./writing/csp-img-src-redirect.md";

const bodies: Record<string, string> = {
  "csp-img-src-redirect": cspImgSrcRedirect,
};

export function articleBody(slug: string): string | null {
  return bodies[slug] ?? null;
}
