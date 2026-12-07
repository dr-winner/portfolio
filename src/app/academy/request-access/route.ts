import { after, NextRequest, NextResponse } from "next/server";
import { academyDestination } from "@/lib/academy-access";
import { academyWaitlistReady } from "@/lib/academy-enrollment";
import { sameAcademyOrigin, secureAcademyRequest } from "@/lib/academy-request";
import { academyEmailSettings, newAcademyEmailLink, sendAcademyEmail } from "@/lib/academy-email";
import { addAcademyRequest, clearAcademyLink, issueAcademyLoginLink, normalizeAcademyEmail } from "@/lib/academy-waitlist-db";

export const runtime = "nodejs";

function go(next: string, status: string) {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: `/academy/access?next=${next}&request=${status}`, "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: NextRequest) {
  const size = Number(request.headers.get("content-length") ?? "0");
  if (!sameAcademyOrigin(request) ||
      request.headers.get("content-type")?.split(";")[0].trim() !== "application/x-www-form-urlencoded" ||
      !Number.isInteger(size) || size < 1 || size > 2048) {
    return new NextResponse("Invalid request.", { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  const body = await request.text().catch(() => "");
  if (body.length > 2048) return go("studio", "invalid");
  const form = new URLSearchParams(body);
  const next = academyDestination(form.get("next"));
  const email = normalizeAcademyEmail(form.get("email"));
  if (!email || form.get("website")) return go(next, "invalid");
  if (!academyWaitlistReady()) return go(next, "unavailable");

  try {
    // The duplicate and new-request flows deliberately return the same result.
    await addAcademyRequest(email);
    const settings = academyEmailSettings();
    if (settings) {
      after(async () => {
        const { token, digest } = newAcademyEmailLink();
        try {
          if (await issueAcademyLoginLink(email, digest)) {
            try {
              await sendAcademyEmail(settings, email, token, next, false);
            } catch {
              await clearAcademyLink(digest, false);
            }
          }
        } catch {
          // The public response never discloses account status or mail-provider state.
        }
      });
    }
    const result = go(next, "received");
    result.cookies.set("academy_request_received", "1", {
      httpOnly: true,
      secure: secureAcademyRequest(request),
      sameSite: "lax",
      path: "/academy",
      maxAge: 120,
    });
    return result;
  } catch {
    return go(next, "unavailable");
  }
}
