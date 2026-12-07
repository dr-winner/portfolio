import { NextRequest, NextResponse } from "next/server";
import { academyCookie, academyDestination, academyEmailSessionSeconds, academyMemberPath } from "@/lib/academy-access";
import { academyEmailSettings, academyLinkTokenPattern, digestAcademyLink } from "@/lib/academy-email";
import { academyWaitlistReady } from "@/lib/academy-enrollment";
import { createVerifiedAcademyMemberSession } from "@/lib/academy-member";
import { sameAcademyOrigin, secureAcademyRequest } from "@/lib/academy-request";
import { consumeAcademyEmailLink } from "@/lib/academy-waitlist-db";

export const runtime = "nodejs";

function go(path: string) {
  return new NextResponse(null, { status: 303, headers: { Location: path, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}

export async function POST(request: NextRequest) {
  const size = Number(request.headers.get("content-length") ?? "0");
  if (!sameAcademyOrigin(request) || request.headers.get("content-type")?.split(";")[0].trim() !== "application/x-www-form-urlencoded" ||
      !Number.isInteger(size) || size < 1 || size > 512) {
    return new NextResponse("Invalid request.", { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  if (!academyEmailSettings() || !academyWaitlistReady()) return go("/academy/access");
  const body = await request.text().catch(() => "");
  const form = new URLSearchParams(body);
  const token = form.get("token") ?? "";
  const next = academyDestination(form.get("next"));
  const error = `/academy/open?next=${next}&error=`;
  if (body.length > 512 || !academyLinkTokenPattern.test(token)) return go(error + "invalid");
  try {
    const member = await consumeAcademyEmailLink(digestAcademyLink(token));
    const session = member && createVerifiedAcademyMemberSession(member);
    if (!session) return go(error + "invalid");
    const response = go(academyMemberPath(next));
    response.cookies.set(academyCookie, session, {
      httpOnly: true, secure: secureAcademyRequest(request), sameSite: "lax", path: "/academy", maxAge: academyEmailSessionSeconds,
    });
    return response;
  } catch {
    return go(error + "unavailable");
  }
}
