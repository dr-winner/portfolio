import "server-only";
import postgres from "postgres";
import { academyDatabaseSettings } from "./academy-database-config.mjs";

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

export function isAcademyDatabaseConfigured(): boolean {
  return academyDatabaseSettings() !== null;
}

function db() {
  const settings = academyDatabaseSettings();
  if (!settings) throw new Error("Academy database is not configured.");
  // Use a small, lazy per-process pool. Tagged queries still bind all values.
  const sql = connection ??= postgres(settings.url, {
    max: 2,
    idle_timeout: 10,
    connect_timeout: 8,
    prepare: false,
  });
  return { sql, table: sql(settings.table) };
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
  const { sql, table } = db();
  await sql`
    INSERT INTO ${table} (email)
    VALUES (${normalized})
    ON CONFLICT (email) DO NOTHING
  `;
}

export async function listAcademyRequests(): Promise<AcademyRequest[]> {
  const { sql, table } = db();
  const rows = await sql<(Omit<AcademyRequest, "createdAt"> & { createdAt: Date })[]>`
    SELECT id, email, status, created_at AS "createdAt"
    FROM ${table}
    ORDER BY created_at DESC, id DESC
    LIMIT 200
  `;
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

/** Approve or rotate atomically. A revoked request stays revoked. */
export async function approveAcademyRequest(id: string, digest: string): Promise<boolean> {
  if (!ID.test(id) || !DIGEST.test(digest)) return false;
  const { sql, table } = db();
  const rows = await sql<{ id: string }[]>`
    UPDATE ${table}
    SET status = 'approved', invite_digest = ${digest}
    WHERE id = ${id} AND status IN ('pending', 'approved')
    RETURNING id
  `;
  return rows.length === 1;
}

/** Invalidate the pending request or issued invite without erasing its record. */
export async function revokeAcademyRequest(id: string): Promise<boolean> {
  if (!ID.test(id)) return false;
  const { sql, table } = db();
  const rows = await sql<{ id: string }[]>`
    UPDATE ${table}
    SET status = 'revoked', invite_digest = NULL
    WHERE id = ${id} AND status IN ('pending', 'approved')
    RETURNING id
  `;
  return rows.length === 1;
}

export async function findAcademyInviteByDigest(digest: string): Promise<AcademyInvite | null> {
  if (!DIGEST.test(digest)) return null;
  const { sql, table } = db();
  const rows = await sql<AcademyInvite[]>`
    SELECT id, invite_digest AS digest
    FROM ${table}
    WHERE invite_digest = ${digest} AND status = 'approved'
  `;
  return rows[0] ?? null;
}

export async function findAcademyInviteById(id: string): Promise<AcademyInvite | null> {
  if (!ID.test(id)) return null;
  const { sql, table } = db();
  const rows = await sql<AcademyInvite[]>`
    SELECT id, invite_digest AS digest
    FROM ${table}
    WHERE id = ${id} AND status = 'approved'
  `;
  return rows[0] ?? null;
}

/** First approval and resend use a separate slot from self-service login. */
export async function issueAcademyApprovalLink(id: string, digest: string, sessionDigest: string, resend: boolean): Promise<string | null> {
  if (!ID.test(id) || !DIGEST.test(digest) || !DIGEST.test(sessionDigest)) return null;
  const expected = resend ? "approved" : "pending";
  const { sql, table } = db();
  const [row] = await sql<{ email: string }[]>`
    UPDATE ${table}
    SET status = 'approved',
        invite_digest = COALESCE(invite_digest, ${sessionDigest}),
        approval_link_digest = ${digest},
        approval_link_expires = now() + interval '48 hours'
    WHERE id = ${id} AND status = ${expected}
      AND (approval_link_expires IS NULL OR approval_link_expires <= now() + interval '47 hours 59 minutes')
    RETURNING email
  `;
  return row?.email ?? null;
}

export async function issueAcademyLoginLink(email: string, digest: string): Promise<boolean> {
  if (!normalizeAcademyEmail(email) || !DIGEST.test(digest)) return false;
  const { sql, table } = db();
  const rows = await sql`
    UPDATE ${table}
    SET login_link_digest = ${digest}, login_link_expires = now() + interval '15 minutes'
    WHERE email = ${email} AND status = 'approved'
      AND (login_link_expires IS NULL OR login_link_expires <= now())
    RETURNING id
  `;
  return rows.length === 1;
}

export async function clearAcademyLink(digest: string, approval: boolean) {
  const { sql, table } = db();
  if (approval) {
    await sql`UPDATE ${table} SET approval_link_digest = NULL, approval_link_expires = NULL WHERE approval_link_digest = ${digest}`;
  } else {
    await sql`UPDATE ${table} SET login_link_digest = NULL, login_link_expires = NULL WHERE login_link_digest = ${digest}`;
  }
}

/** Claim a one-time link and prepare its session as one transaction. */
export async function consumeAcademyEmailLink<T>(
  digest: string,
  prepare: (member: AcademyInvite) => T,
): Promise<T | null> {
  if (!DIGEST.test(digest)) return null;
  const { sql, table } = db();
  return sql.begin(async (tx) => {
    const [approval] = await tx<AcademyInvite[]>`
      UPDATE ${table}
      SET approval_link_digest = NULL
      WHERE approval_link_digest = ${digest} AND approval_link_expires > now() AND status = 'approved'
      RETURNING id, invite_digest AS digest
    `;
    if (approval) return prepare(approval);
    const [login] = await tx<AcademyInvite[]>`
      UPDATE ${table}
      SET login_link_digest = NULL, login_link_expires = LEAST(login_link_expires, now() + interval '30 seconds')
      WHERE login_link_digest = ${digest} AND login_link_expires > now() AND status = 'approved'
      RETURNING id, invite_digest AS digest
    `;
    return login ? prepare(login) : null;
  }) as Promise<T | null>;
}
