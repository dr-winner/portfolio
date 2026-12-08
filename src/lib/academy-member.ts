import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { academyEmailSettings } from "./academy-email";
import { redirect } from "next/navigation";
import {
  academyAccessConfig, academyCookie, issueAcademySession, issueVerifiedAcademySession, readAcademyConfig,
  verifyAcademySession, type AcademyDestination,
} from "./academy-access";
import {
  findAcademyInviteByDigest, findAcademyInviteById, isAcademyDatabaseConfigured,
} from "./academy-waitlist-db";

const rowIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const codePattern = /^[A-Za-z0-9_-]{43}$/;

export function academyDatabaseAccessReady() {
  const secret = process.env.ACADEMY_SESSION_SECRET;
  return !!secret && /^[0-9a-fA-F]{64}$/.test(secret) && isAcademyDatabaseConfigured();
}

export function academyMemberAccessReady() {
  return academyDatabaseAccessReady() || Boolean(readAcademyConfig());
}

function rowConfig(row: { id: string; digest: string }, prefix = "db-") {
  if (!rowIdPattern.test(row.id)) return null;
  return academyAccessConfig(process.env.ACADEMY_SESSION_SECRET, `${prefix}${row.id.toLowerCase()}:${row.digest}`);
}

export async function createAcademyMemberSession(code: string) {
  const legacy = readAcademyConfig();
  if (!codePattern.test(code)) return null;
  const legacySession = legacy && issueAcademySession(legacy, code);
  if (legacySession && !legacySession.startsWith("db-") && !legacySession.startsWith("mail-") && !legacySession.startsWith("academy-owner.")) return legacySession;
  if (!academyDatabaseAccessReady()) return null;
  const digest = createHash("sha256").update(code).digest("hex");
  const row = await findAcademyInviteByDigest(digest);
  const config = row && rowConfig(row);
  return config ? issueAcademySession(config, code) : null;
}

export async function hasAcademySession() {
  const value = (await cookies()).get(academyCookie)?.value;
  if (!value || value.length > 130 || value.startsWith("academy-owner.")) return false;
  const prefix = value.startsWith("mail-") ? "mail-" : value.startsWith("db-") ? "db-" : null;
  // In email-link mode every member session must map to an approved database row.
  if (!prefix) return !academyEmailSettings() && verifyAcademySession(readAcademyConfig(), value);
  if (!academyDatabaseAccessReady()) return false;
  const id = value.split(".", 1)[0].slice(prefix.length);
  if (!rowIdPattern.test(id)) return false;
  try {
    const row = await findAcademyInviteById(id);
    return !!row && verifyAcademySession(rowConfig(row, prefix), value);
  } catch {
    // A datastore outage must never grant access.
    return false;
  }
}

export async function requireAcademyMember(destination: AcademyDestination) {
  if (!(await hasAcademySession())) redirect(`/academy/access?next=${destination}`);
}

/** Only call after atomically consuming a valid email token. */
export function createVerifiedAcademyMemberSession(row: { id: string; digest: string }) {
  const config = rowConfig(row, "mail-");
  return config && issueVerifiedAcademySession(config, `mail-${row.id}`);
}
