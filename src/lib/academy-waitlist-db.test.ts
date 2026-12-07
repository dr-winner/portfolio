import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import postgres from "postgres";
import {
  addAcademyRequest,
  approveAcademyRequest,
  findAcademyInviteByDigest,
  findAcademyInviteById,
  isAcademyDatabaseConfigured,
  listAcademyRequests,
  normalizeAcademyEmail,
  revokeAcademyRequest,
} from "./academy-waitlist-db.ts";

test("normalizes mailbox case and whitespace without dropping plus tags", () => {
  assert.equal(normalizeAcademyEmail(" Learner+Academy@Example.COM "), "learner+academy@example.com");
  for (const bad of [null, 42, "", "a@b", "a@a..b", "a@-example.com", "a..x@example.com", "a\nb@example.com", "a@example.com?subject=hello", "a".repeat(65) + "@example.com"]) {
    assert.equal(normalizeAcademyEmail(bad), null, String(bad));
  }
});

test("database configuration is optional, and malformed inputs fail closed", async () => {
  const original = process.env.ACADEMY_DATABASE_URL;
  try {
    delete process.env.ACADEMY_DATABASE_URL;
    assert.equal(isAcademyDatabaseConfigured(), false);
    await assert.rejects(addAcademyRequest("learner@example.com"), /not configured/i);
    process.env.ACADEMY_DATABASE_URL = "https://example.test/database";
    assert.equal(isAcademyDatabaseConfigured(), false);
    process.env.ACADEMY_DATABASE_URL = "postgresql://localhost:5432/academy_waitlist_test";
    assert.equal(isAcademyDatabaseConfigured(), true);
    assert.equal(await approveAcademyRequest("bad-id", "f".repeat(64)), false);
    assert.equal(await revokeAcademyRequest("bad-id"), false);
    assert.equal(await findAcademyInviteByDigest("not-a-digest"), null);
    assert.equal(await findAcademyInviteById("bad-id"), null);
  } finally {
    if (original === undefined) delete process.env.ACADEMY_DATABASE_URL;
    else process.env.ACADEMY_DATABASE_URL = original;
  }
});

const testUrl = process.env.ACADEMY_TEST_DATABASE_URL;
test("PostgreSQL deduplication, approval, rotation, digest lookup and revocation", { skip: !testUrl }, async () => {
  if (!testUrl) throw new Error("Missing Academy test database URL.");
  const url = new URL(testUrl);
  assert.match(url.protocol, /^postgres(?:ql)?:$/);
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname), "Use a local test database only");
  assert.equal(url.pathname, "/academy_waitlist_test", "Use the dedicated disposable database");

  // Never touch public-schema tables, even if the test database is reused.
  const schema = `waitlist_${randomBytes(8).toString("hex")}`;
  url.searchParams.set("search_path", schema);
  const sql = postgres(url.toString(), { max: 1, prepare: false });
  const previousUrl = process.env.ACADEMY_DATABASE_URL;
  try {
    await sql`CREATE SCHEMA ${sql(schema)}`;
    await sql.unsafe(await readFile(new URL("../../migrations/001_academy_waitlist.sql", import.meta.url), "utf8"));
    process.env.ACADEMY_DATABASE_URL = url.toString();

    await Promise.all(Array.from({ length: 8 }, (_, i) =>
      addAcademyRequest(i % 2 ? " Learner@EXAMPLE.COM " : "learner@example.com")));
    await addAcademyRequest("second@example.com");
    const requests = await listAcademyRequests();
    assert.equal(requests.length, 2);
    const first = requests.find((request) => request.email === "learner@example.com");
    assert.ok(first);
    assert.match(first.id, /^[0-9a-f]/);
    assert.equal(first.status, "pending");
    assert.equal(new Date(first.createdAt).toISOString(), first.createdAt);
    assert.equal(await findAcademyInviteById(first.id), null);

    const digest = createHash("sha256").update(randomBytes(32)).digest("hex");
    const anotherDigest = createHash("sha256").update(randomBytes(32)).digest("hex");
    assert.equal(await approveAcademyRequest(first.id, "not-a-digest"), false);
    assert.equal(await approveAcademyRequest(first.id, digest), true);
    assert.deepEqual(await findAcademyInviteByDigest(digest), { id: first.id, digest });
    assert.equal(await approveAcademyRequest(first.id, anotherDigest), true);
    assert.equal(await findAcademyInviteByDigest(digest), null);
    assert.deepEqual(await findAcademyInviteById(first.id), { id: first.id, digest: anotherDigest });
    assert.equal(await revokeAcademyRequest(first.id), true);
    assert.equal(await revokeAcademyRequest(first.id), false);
    assert.equal(await findAcademyInviteByDigest(anotherDigest), null);
    assert.equal(await findAcademyInviteById(first.id), null);
    assert.equal(await approveAcademyRequest(first.id, digest), false);
    await addAcademyRequest("LEARNER@example.com");
    assert.equal((await listAcademyRequests()).find((request) => request.id === first.id)?.status, "revoked");
  } finally {
    if (previousUrl === undefined) delete process.env.ACADEMY_DATABASE_URL;
    else process.env.ACADEMY_DATABASE_URL = previousUrl;
    try {
      await sql`DROP SCHEMA IF EXISTS ${sql(schema)} CASCADE`;
    } finally {
      await sql.end();
    }
  }
});
