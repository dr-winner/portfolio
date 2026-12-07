import { NextRequest, NextResponse } from "next/server";
import { sameAcademyOrigin, secureAcademyRequest } from "@/lib/academy-request";
import { academyAdminCookie, academyAdminPath } from "@/lib/academy-admin";

export const runtime = "nodejs";
const responseHeaders = { "Cache-Control": "private, no-store" };

export function POST(request: NextRequest) {
  if (!sameAcademyOrigin(request)) {
    return new NextResponse("Invalid sign-out request.", { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const response = new NextResponse(null, { status: 303, headers: { ...responseHeaders, Location: academyAdminPath } });
  response.cookies.set(academyAdminCookie, "", {
    path: academyAdminPath,
    httpOnly: true,
    secure: secureAcademyRequest(request),
    sameSite: "strict",
    maxAge: 0,
  });
  return response;
}
