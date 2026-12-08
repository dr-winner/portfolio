import { NextRequest, NextResponse } from "next/server";
import { academyCookie, academyDestination, academyEmailSessionSeconds, academyMemberPath } from "@/lib/academy-access";
import { academyEmailSettings, academyLinkTokenPattern, digestAcademyLink } from "@/lib/academy-email";
import { academyWaitlistReady } from "@/lib/academy-enrollment";
import { academyDatabaseAccessReady, createVerifiedAcademyMemberSession, hasAcademySession } from "@/lib/academy-member";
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
  if (await hasAcademySession()) return go(academyMemberPath(next));
  if (body.length > 512 || !academyLinkTokenPattern.test(token)) {
    console.warn("academy.redeem.invalid_format");
    return go(error + "invalid");
  }
  if (!academyDatabaseAccessReady()) {
    console.error("academy.redeem.session_config_unavailable");
    return go(error + "unavailable");
  }
  try {
    const session = await consumeAcademyEmailLink(digestAcademyLink(token), (member) => {
      const signed = createVerifiedAcademyMemberSession(member);
      if (!signed) throw new Error("academy_session_unavailable");
      return signed;
    });
    if (!session) {
      console.warn("academy.redeem.link_not_current");
      return go(error + "invalid");
    }
    const response = go(academyMemberPath(next));
    response.cookies.set(academyCookie, session, {
      httpOnly: true, secure: secureAcademyRequest(request), sameSite: "lax", path: "/academy", maxAge: academyEmailSessionSeconds,
    });
    return response;
  } catch (errorCause) {
    console.error(errorCause instanceof Error && errorCause.message === "academy_session_unavailable"
      ? "academy.redeem.session_unavailable" : "academy.redeem.database_unavailable");
    return go(error + "unavailable");
  }
}
