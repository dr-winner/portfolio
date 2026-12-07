import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { AcademyDestination } from "./academy-access";

export const academyLinkTokenPattern = /^[A-Za-z0-9_-]{43}$/;
export const digestAcademyLink = (token: string) => createHash("sha256").update(token).digest("hex");
export function newAcademyEmailLink() {
  const token = randomBytes(32).toString("base64url");
  return { token, digest: digestAcademyLink(token) };
}

export function academyEmailSettings() {
  const apiKey = process.env.ACADEMY_RESEND_API_KEY?.trim() || process.env.RESEND_API_KEY?.trim();
  const from = process.env.ACADEMY_EMAIL_FROM?.trim();
  if (process.env.ACADEMY_EMAIL_LINKS !== "1" || !apiKey || !from || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(from)) return null;
  return { apiKey, from };
}

export async function sendAcademyEmail(
  settings: NonNullable<ReturnType<typeof academyEmailSettings>>,
  email: string, token: string, destination: AcademyDestination, approval: boolean,
  transport = fetch,
) {
  // Never derive the email destination from the browser Host header.
  const link = new URL("/academy/open", "https://duvorrichardwinner.me");
  link.searchParams.set("next", destination);
  // Fragments are not sent in HTTP request URLs, referrers, or access logs.
  link.hash = token;
  const title = approval ? "Your Academy access is approved" : "Your Academy sign-in link";
  const intro = approval ? "You’re approved to join drWinner Academy." : "Here’s the link you requested for drWinner Academy.";
  const expiry = approval ? "This link works once and expires in 48 hours." : "This link works once and expires in 15 minutes.";
  const response = await transport("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${settings.apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `academy/${digestAcademyLink(token)}` },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      from: `drWinner Academy <${settings.from}>`, to: [email], subject: title,
      text: `${intro}\n\nOpen the Academy: ${link.href}\n\n${expiry} If you didn’t request access, you can ignore this email.`,
      html: `<p>${intro}</p><p><a href="${link.href}">Open the Academy</a></p><p>${expiry} If you didn’t request access, you can ignore this email.</p>`,
    }),
  });
  if (!response.ok) throw new Error("Academy email was not accepted for sending.");
}
