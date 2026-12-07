import type { NextRequest } from "next/server";

// Compare to the actual form destination, not Next's internal localhost URL.
export function sameAcademyOrigin(request: NextRequest) {
  const raw = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!raw || !host) return false;
  try {
    const expected = new URL(`${secureAcademyRequest(request) ? "https:" : "http:"}//${host}`);
    return raw === expected.origin;
  } catch {
    return false;
  }
}

export function secureAcademyRequest(request: NextRequest) {
  return process.env.VERCEL === "1" || request.nextUrl.protocol === "https:";
}
