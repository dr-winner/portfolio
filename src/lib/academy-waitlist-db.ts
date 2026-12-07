import "server-only";
import postgres from "postgres";

export type AcademyRequestStatus = "pending" | "approved" | "revoked";
export type AcademyRequest = {
  id: string;
  email: string;
  status: AcademyRequestStatus;
  createdAt: string;
};
export type AcademyInvite = { id: string; digest: string };

const ID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const DIGEST = /^[a-f0-9]{64}$/;
const EMAIL_LOCAL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

let connection: ReturnType<typeof postgres> | undefined;

function databaseUrl(): string | undefined {
  const value = process.env.ACADEMY_DATABASE_URL?.trim();
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return (url.protocol === "postgres:" || url.protocol === "postgresql:") && url.hostname
      ? value : undefined;
  } catch {
    return undefined;
  }
}

export function isAcademyDatabaseConfigured(): boolean {
  return databaseUrl() !== undefined;
}

function db(): ReturnType<typeof postgres> {
  const url = databaseUrl();
  if (!url) throw new Error("Academy database is not configured.");
  // Use a small, lazy per-process pool. Transaction poolers may not support
  // session-scoped prepared statements. Tagged queries still bind all values.
  return connection ??= postgres(url, {
    max: 2,
    idle_timeout: 10,
    connect_timeout: 8,
    prepare: false,
  });
}

/** Canonical storage key for ordinary mailbox addresses. */
export function normalizeAcademyEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length > 254 || !/^[\x21-\x7e]+$/.test(trimmed)) return null;
  const email = trimmed.toLowerCase();
  const [local, domain, ...extra] = email.split("@");
  if (!local || local.length > 64 || !EMAIL_LOCAL.test(local) ||
      local.startsWith(".") || local.endsWith(".") || local.includes("..") ||
      !domain || extra.length) return null;
  const labels = domain.split(".");
  return labels.length > 1 && labels.every((label) => DOMAIN_LABEL.test(label)) ? email : null;
}

/** Deliberately returns no information about whether an email was already present. */
export async function addAcademyRequest(email: string): Promise<void> {
  const normalized = normalizeAcademyEmail(email);
  if (!normalized) throw new Error("Invalid Academy email address.");
  const sql = db();
  await sql`
    INSERT INTO academy_waitlist_requests (email)
    VALUES (${normalized})
    ON CONFLICT (email) DO NOTHING
  `;
}

export async function listAcademyRequests(): Promise<AcademyRequest[]> {
  const sql = db();
  const rows = await sql<(Omit<AcademyRequest, "createdAt"> & { createdAt: Date })[]>`
    SELECT id, email, status, created_at AS "createdAt"
    FROM academy_waitlist_requests
    ORDER BY created_at DESC, id DESC
    LIMIT 200
  `;
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

/** Approve or rotate atomically. A revoked request stays revoked. */
export async function approveAcademyRequest(id: string, digest: string): Promise<boolean> {
  if (!ID.test(id) || !DIGEST.test(digest)) return false;
  const sql = db();
  const rows = await sql<{ id: string }[]>`
    UPDATE academy_waitlist_requests
    SET status = 'approved', invite_digest = ${digest}
    WHERE id = ${id} AND status IN ('pending', 'approved')
    RETURNING id
  `;
  return rows.length === 1;
}

/** Invalidate the pending request or issued invite without erasing its record. */
export async function revokeAcademyRequest(id: string): Promise<boolean> {
  if (!ID.test(id)) return false;
  const sql = db();
  const rows = await sql<{ id: string }[]>`
    UPDATE academy_waitlist_requests
    SET status = 'revoked', invite_digest = NULL
    WHERE id = ${id} AND status IN ('pending', 'approved')
    RETURNING id
  `;
  return rows.length === 1;
}

export async function findAcademyInviteByDigest(digest: string): Promise<AcademyInvite | null> {
  if (!DIGEST.test(digest)) return null;
  const sql = db();
  const rows = await sql<AcademyInvite[]>`
    SELECT id, invite_digest AS digest
    FROM academy_waitlist_requests
    WHERE invite_digest = ${digest} AND status = 'approved'
  `;
  return rows[0] ?? null;
}

export async function findAcademyInviteById(id: string): Promise<AcademyInvite | null> {
  if (!ID.test(id)) return null;
  const sql = db();
  const rows = await sql<AcademyInvite[]>`
    SELECT id, invite_digest AS digest
    FROM academy_waitlist_requests
    WHERE id = ${id} AND status = 'approved'
  `;
  return rows[0] ?? null;
}
