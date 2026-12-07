import { NextRequest, NextResponse } from "next/server";
import { academyAdminCookie, newAcademyInvite, readAcademyAdminConfig, verifyAcademyAdminSession } from "@/lib/academy-admin";
import { academyEmailSettings, newAcademyEmailLink, sendAcademyEmail } from "@/lib/academy-email";
import { sameAcademyOrigin } from "@/lib/academy-request";
import { approveAcademyRequest, clearAcademyLink, isAcademyDatabaseConfigured, issueAcademyApprovalLink, revokeAcademyRequest } from "@/lib/academy-waitlist-db";

export const runtime = "nodejs";
function json(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  if (!sameAcademyOrigin(request)) return json({ error: "Invalid request." }, 400);
  if (!verifyAcademyAdminSession(readAcademyAdminConfig(), request.cookies.get(academyAdminCookie)?.value)) {
    return json({ error: "Your admin session has ended. Sign in again." }, 401);
  }
  const size = Number(request.headers.get("content-length") ?? "0");
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json" ||
      !Number.isInteger(size) || size < 1 || size > 1024) {
    return json({ error: "Invalid request." }, 400);
  }
  let payload: unknown;
  try {
    const body = await request.text();
    if (body.length > 1024) return json({ error: "Invalid request." }, 400);
    payload = JSON.parse(body);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (!payload || typeof payload !== "object" || !("id" in payload) || !("action" in payload) ||
      typeof payload.id !== "string" || !/^[a-z0-9][a-z0-9_-]{0,127}$/i.test(payload.id) ||
      !["approve", "rotate", "resend", "revoke"].some((action) => action === payload.action)) {
    return json({ error: "Invalid request." }, 400);
  }
  try {
    if (!isAcademyDatabaseConfigured()) return json({ error: "The waitlist is unavailable." }, 503);
    if (payload.action === "revoke") {
      return await revokeAcademyRequest(payload.id) ? json({ status: "revoked" }) : json({ error: "Request no longer available." }, 404);
    }
    const settings = academyEmailSettings();
    if (settings) {
      if (payload.action !== "approve" && payload.action !== "resend") return json({ error: "Invalid action." }, 400);
      const { token, digest } = newAcademyEmailLink();
      const email = await issueAcademyApprovalLink(payload.id, digest, newAcademyInvite().digest, payload.action === "resend");
      if (!email) return json({ error: "Refresh the queue before retrying. Wait one minute between sends." }, 409);
      try {
        await sendAcademyEmail(settings, email, token, "studio", true);
        return json({ status: "approved", emailQueued: true });
      } catch {
        await clearAcademyLink(digest, true).catch(() => {});
        return json({ status: "approved", emailQueued: false });
      }
    }
    if (payload.action === "resend") return json({ error: "Email delivery isn’t configured." }, 503);
    const { code, digest } = newAcademyInvite();
    return await approveAcademyRequest(payload.id, digest)
      ? json({ status: "approved", code })
      : json({ error: "Request no longer available." }, 404);
  } catch {
    return json({ error: "Could not save the change. Try again shortly." }, 503);
  }
}
