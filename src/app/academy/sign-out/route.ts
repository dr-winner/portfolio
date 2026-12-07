import { NextRequest, NextResponse } from "next/server";
import { sameAcademyOrigin, secureAcademyRequest } from "@/lib/academy-request";
import { academyCookie } from "@/lib/academy-access";

export async function POST(request: NextRequest) {
  if (!sameAcademyOrigin(request)) {
    return new NextResponse("Invalid sign-out request.", { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: "/academy", "Cache-Control": "private, no-store" },
  });
  response.cookies.set(academyCookie, "", {
    httpOnly: true,
    secure: secureAcademyRequest(request),
    sameSite: "lax",
    path: "/academy",
    maxAge: 0,
  });
  return response;
}
