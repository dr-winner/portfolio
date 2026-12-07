import { NextRequest, NextResponse } from "next/server";
import { sameAcademyOrigin, secureAcademyRequest } from "@/lib/academy-request";
import {
  academyAdminCookie,
  academyAdminPath,
  academyAdminSessionSeconds,
  issueAcademyAdminSession,
  readAcademyAdminConfig,
} from "@/lib/academy-admin";

export const runtime = "nodejs";
const responseHeaders = { "Cache-Control": "private, no-store" };

export async function POST(request: NextRequest) {
  const size = Number(request.headers.get("content-length") ?? "0");
  if (!sameAcademyOrigin(request) ||
      request.headers.get("content-type")?.split(";")[0].trim() !== "application/x-www-form-urlencoded" ||
      !Number.isInteger(size) || size < 1 || size > 1024) {
    return new NextResponse("Invalid sign-in request.", { status: 400, headers: responseHeaders });
  }
  let code: string;
  try {
    const body = await request.text();
    if (body.length > 1024) return new NextResponse("Invalid sign-in request.", { status: 400, headers: responseHeaders });
    code = new URLSearchParams(body).get("code")?.trim() ?? "";
  } catch {
    return new NextResponse("Invalid sign-in request.", { status: 400, headers: responseHeaders });
  }

  const session = issueAcademyAdminSession(readAcademyAdminConfig(), code);
  const response = new NextResponse(null, {
    status: 303,
    headers: { ...responseHeaders, Location: session ? academyAdminPath : `${academyAdminPath}?error=invalid` },
  });
  if (session) response.cookies.set(academyAdminCookie, session, {
    path: academyAdminPath,
    httpOnly: true,
    secure: secureAcademyRequest(request),
    sameSite: "strict",
    maxAge: academyAdminSessionSeconds,
  });
  return response;
}
