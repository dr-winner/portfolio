import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const academyCookie = "academy_member";
export const academySessionSeconds = 8 * 60 * 60;
export const academyEmailSessionSeconds = 30 * 24 * 60 * 60;
const codePattern = /^[A-Za-z0-9_-]{43}$/;
const memberPattern = /^[a-z0-9][a-z0-9_-]{1,63}$/;

export function academyAccessConfig(secret: string | undefined, list: string | undefined) {
  if (!secret || !/^[0-9a-fA-F]{64}$/.test(secret) || !list) return null;
  const members = new Map<string, string>();
  const digests = new Set<string>();
  for (const entry of list.trim().split(/[\n,]+/)) {
    const [member, digest, extra] = entry.trim().split(":");
    if (extra !== undefined || !memberPattern.test(member) || !digest || !/^[0-9a-f]{64}$/.test(digest) || members.has(member) || digests.has(digest)) return null;
    members.set(member, digest);
    digests.add(digest);
  }
  return { secret: Buffer.from(secret, "hex"), members };
}

type AcademyConfig = NonNullable<ReturnType<typeof academyAccessConfig>>;

function match(a: string, b: string) {
  return a.length === b.length && timingSafeEqual(Buffer.from(a, "ascii"), Buffer.from(b, "ascii"));
}

function signature(config: AcademyConfig, member: string, expiry: number, digest: string) {
  return createHmac("sha256", config.secret)
    .update(`academy:v1:${member}:${expiry}:${digest}`)
    .digest("base64url");
}

export function issueAcademySession(config: AcademyConfig, code: string, now = Math.floor(Date.now() / 1000)) {
  if (!codePattern.test(code)) return null;
  const candidate = createHash("sha256").update(code).digest("hex");
  let member: string | undefined;
  for (const [id, digest] of config.members) {
    if (match(digest, candidate)) member = id;
  }
  if (!member) return null;
  const expiry = now + academySessionSeconds;
  return `${member}.${expiry}.${signature(config, member, expiry, candidate)}`;
}

export function issueVerifiedAcademySession(config: AcademyConfig, member: string, now = Math.floor(Date.now() / 1000)) {
  const digest = config.members.get(member);
  if (!member.startsWith("mail-") || !digest) return null;
  const expiry = now + academyEmailSessionSeconds;
  return `${member}.${expiry}.${signature(config, member, expiry, digest)}`;
}

export function verifyAcademySession(config: AcademyConfig | null, value: string | undefined, now = Math.floor(Date.now() / 1000)) {
  if (!config || !value || value.length > 130) return false;
  const [member, expires, mac, extra] = value.split(".");
  if (extra !== undefined || !memberPattern.test(member) || !expires || !/^\d{1,12}$/.test(expires) || !mac || !codePattern.test(mac)) return false;
  const digest = config.members.get(member);
  const expiry = Number(expires);
  return !!digest && expiry > now && expiry <= now + (member.startsWith("mail-") ? academyEmailSessionSeconds : academySessionSeconds) && match(mac, signature(config, member, expiry, digest));
}

export function readAcademyConfig() {
  return academyAccessConfig(process.env.ACADEMY_SESSION_SECRET, process.env.ACADEMY_APPROVED_INVITES);
}

export type AcademyDestination = "studio" | "clinic";
export function academyDestination(value: unknown): AcademyDestination {
  return value === "clinic" ? "clinic" : "studio";
}
export function academyMemberPath(destination: AcademyDestination) {
  return destination === "clinic" ? "/academy/resilient-clinic" : "/academy/studio";
}
