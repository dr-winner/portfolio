import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  academyAccessConfig, academyCookie, issueAcademySession, readAcademyConfig,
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

function rowConfig(row: { id: string; digest: string }) {
  if (!rowIdPattern.test(row.id)) return null;
  return academyAccessConfig(process.env.ACADEMY_SESSION_SECRET, `db-${row.id.toLowerCase()}:${row.digest}`);
}

export async function createAcademyMemberSession(code: string) {
  const legacy = readAcademyConfig();
  if (!codePattern.test(code)) return null;
  const legacySession = legacy && issueAcademySession(legacy, code);
  if (legacySession && !legacySession.startsWith("db-") && !legacySession.startsWith("academy-owner.")) return legacySession;
  if (!academyDatabaseAccessReady()) return null;
  const digest = createHash("sha256").update(code).digest("hex");
  const row = await findAcademyInviteByDigest(digest);
  const config = row && rowConfig(row);
  return config ? issueAcademySession(config, code) : null;
}

export async function hasAcademySession() {
  const value = (await cookies()).get(academyCookie)?.value;
  if (!value || value.length > 130 || value.startsWith("academy-owner.")) return false;
  if (!value.startsWith("db-")) return verifyAcademySession(readAcademyConfig(), value);
  if (!academyDatabaseAccessReady()) return false;
  const id = value.split(".", 1)[0].slice(3);
  if (!rowIdPattern.test(id)) return false;
  try {
    const row = await findAcademyInviteById(id);
    return !!row && verifyAcademySession(rowConfig(row), value);
  } catch {
    // A datastore outage must never grant access.
    return false;
  }
}

export async function requireAcademyMember(destination: AcademyDestination) {
  if (!(await hasAcademySession())) redirect(`/academy/access?next=${destination}`);
}
