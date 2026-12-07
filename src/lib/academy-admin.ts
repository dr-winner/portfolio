import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const academyAdminCookie = "academy_admin";
export const academyAdminPath = "/academy/admin";
export const academyAdminSessionSeconds = 4 * 60 * 60;

const hexDigest = /^[\da-f]{64}$/i;
const codeShape = /^[A-Za-z0-9_-]{43}$/;
const owner = "academy-owner";
type AdminConfig = { secret: Buffer; digest: string };

export function academyAdminConfig(secret?: string, digest?: string): AdminConfig | null {
  if (!secret || !digest || !hexDigest.test(secret) || !hexDigest.test(digest)) return null;
  return { secret: Buffer.from(secret, "hex"), digest: digest.toLowerCase() };
}

export function readAcademyAdminConfig() {
  return academyAdminConfig(process.env.ACADEMY_SESSION_SECRET, process.env.ACADEMY_ADMIN_CODE_DIGEST);
}

function sameValue(a: string, b: string) {
  return a.length === b.length && timingSafeEqual(Buffer.from(a, "ascii"), Buffer.from(b, "ascii"));
}

function signature(config: AdminConfig, expiry: number) {
  return createHmac("sha256", config.secret)
    .update(`academy-admin:v1:${owner}:${expiry}:${config.digest}`)
    .digest("base64url");
}

export function issueAcademyAdminSession(config: AdminConfig | null, code: string, now = Math.floor(Date.now() / 1000)) {
  if (!config || !codeShape.test(code) || !sameValue(config.digest, createHash("sha256").update(code).digest("hex"))) return null;
  const expiry = now + academyAdminSessionSeconds;
  return `${owner}.${expiry}.${signature(config, expiry)}`;
}

export function verifyAcademyAdminSession(config: AdminConfig | null, cookie?: string, now = Math.floor(Date.now() / 1000)) {
  if (!config || !cookie || cookie.length > 80) return false;
  const [id, expiry, mac, extra] = cookie.split(".");
  if (id !== owner || !expiry || !/^\d{1,12}$/.test(expiry) || !mac || !codeShape.test(mac) || extra !== undefined) return false;
  const expires = Number(expiry);
  return expires > now && expires <= now + academyAdminSessionSeconds && sameValue(mac, signature(config, expires));
}

export function newAcademyInvite() {
  const code = randomBytes(32).toString("base64url");
  return { code, digest: createHash("sha256").update(code).digest("hex") };
}
