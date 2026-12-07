import { readFile } from "node:fs/promises";
import postgres from "postgres";
import { academyDatabaseSettings } from "../src/lib/academy-database-config.mjs";

export async function migrateAcademyPortfolio(sql) {
  const migration = (await readFile(new URL("../migrations/001_academy_waitlist.sql", import.meta.url), "utf8"))
    .replace(/^(?:BEGIN|COMMIT);\s*$/gm, "");

  const emailLinks = (await readFile(new URL("../migrations/002_academy_email_links.sql", import.meta.url), "utf8"))
    .replace(/^(?:BEGIN|COMMIT);\s*$/gm, "");

  return sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(913046021, 1)`;
    const [schema] = await tx`SELECT EXISTS (
      SELECT 1 FROM pg_catalog.pg_namespace WHERE nspname = 'portfolio'
    ) AS present`;
    if (!schema.present) throw new Error("The portfolio schema is missing.");
    const [table] = await tx`SELECT to_regclass('portfolio.academy_waitlist_requests') IS NOT NULL AS present`;
    if (!table.present) {
      await tx`SET LOCAL search_path TO portfolio`;
      // Fixed migration checked into this repository. No request inputs.
      await tx.unsafe(migration);
    }
    await tx`SET LOCAL search_path TO portfolio`;
    await tx.unsafe(emailLinks);
    const constraints = await tx`
      SELECT constraint_name FROM information_schema.table_constraints
      WHERE table_schema = 'portfolio' AND table_name = 'academy_waitlist_requests'
    `;
    const names = new Set(constraints.map((row) => row.constraint_name));
    for (const name of ["academy_waitlist_requests_pkey", "academy_waitlist_requests_email_key", "academy_waitlist_requests_invite_digest_key", "academy_waitlist_status", "academy_waitlist_approved_digest"]) {
      if (!names.has(name)) throw new Error("Academy table has an unexpected schema.");
    }
    await tx`SELECT id, email, status, invite_digest, created_at, approval_link_digest, approval_link_expires, login_link_digest, login_link_expires FROM portfolio.academy_waitlist_requests LIMIT 0`;
    return !table.present;
  });
}

async function bootstrap() {
  if (process.env.VERCEL_ENV !== "production" || process.env.ACADEMY_BOOTSTRAP_PORTFOLIO_DATABASE !== "1") return;

  const settings = academyDatabaseSettings();
  if (!settings?.portfolio) {
    console.error("Academy bootstrap requires the existing Neon portfolio schema and explicit opt-in.");
    process.exitCode = 1;
    return;
  }

  const sql = postgres(settings.url, { max: 1, connect_timeout: 10, prepare: false, onnotice() {} });
  try {
    const created = await migrateAcademyPortfolio(sql);
    console.log(created ? "Academy waitlist table created in portfolio schema." : "Existing Academy waitlist table verified.");
  } catch (error) {
    // Log an error code only; connection details and data values stay private.
    const code = typeof error?.code === "string" && /^[A-Z0-9_]{1,32}$/.test(error.code) ? error.code : "CONFIGURATION";
    console.error(`Academy database preparation failed (${code}); production build stopped.`);
    process.exitCode = 1;
  } finally {
    await sql.end({ timeout: 3 }).catch(() => {});
  }
}

await bootstrap();
