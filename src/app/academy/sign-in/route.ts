import { NextRequest, NextResponse } from "next/server";
import { academyEmailSettings } from "@/lib/academy-email";
import { academyMemberAccessReady, createAcademyMemberSession } from "@/lib/academy-member";
import { sameAcademyOrigin, secureAcademyRequest } from "@/lib/academy-request";
import {
  academyCookie,
  academyDestination,
  academyMemberPath,
  academySessionSeconds,
} from "@/lib/academy-access";

export const runtime = "nodejs";

function go(path: string) {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: path, "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: NextRequest) {
  if (academyEmailSettings()) return go("/academy/access");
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
  if (!academyMemberAccessReady()) return go(`/academy/access?next=${next}&error=unavailable`);
  let session: string | null;
  try {
    session = await createAcademyMemberSession(form.get("code")?.trim() ?? "");
  } catch {
    return go(`/academy/access?next=${next}&error=unavailable`);
  }
  if (!session) return go(`/academy/access?next=${next}&error=invalid`);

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
