import { NextRequest, NextResponse } from "next/server";
import { sameAcademyOrigin, secureAcademyRequest } from "@/lib/academy-request";
import {
  academyCookie,
  academyDestination,
  academyMemberPath,
  academySessionSeconds,
  issueAcademySession,
  readAcademyConfig,
} from "@/lib/academy-access";

export const runtime = "nodejs";

function go(path: string) {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: path, "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: NextRequest) {
  const size = Number(request.headers.get("content-length") ?? "0");
  if (!sameAcademyOrigin(request) ||
      request.headers.get("content-type")?.split(";")[0].trim() !== "application/x-www-form-urlencoded" ||
      !Number.isInteger(size) || size < 1 || size > 2048) {
    return new NextResponse("Invalid sign-in request.", { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  let form: URLSearchParams;
  try {
    const body = await request.text();
    if (body.length > 2048) return new NextResponse("Invalid sign-in request.", { status: 400 });
    form = new URLSearchParams(body);
  } catch {
    return new NextResponse("Invalid sign-in request.", { status: 400 });
  }

  const next = academyDestination(form.get("next"));
  const config = readAcademyConfig();
  if (!config) return go(`/academy?next=${next}&error=unavailable`);
  const session = issueAcademySession(config, form.get("code")?.trim() ?? "");
  if (!session) return go(`/academy?next=${next}&error=invalid`);

  const response = go(academyMemberPath(next));
  response.cookies.set(academyCookie, session, {
    httpOnly: true,
    secure: secureAcademyRequest(request),
    sameSite: "lax",
    path: "/academy",
    maxAge: academySessionSeconds,
  });
  return response;
}
