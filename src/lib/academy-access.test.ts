import { createHash, randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import {
  academyAccessConfig, academyDestination, academyMemberPath,
  academySessionSeconds, issueAcademySession, verifyAcademySession,
} from "./academy-access.ts";

const secret = randomBytes(32).toString("hex");
const student = randomBytes(32).toString("base64url");
const other = randomBytes(32).toString("base64url");
const digest = (code: string) => createHash("sha256").update(code).digest("hex");
const entry = `student-01:${digest(student)}`;
const second = `student-02:${digest(other)}`;
const now = 1700000000;

test("academy only creates a session for an approved invite", () => {
  const config = academyAccessConfig(secret, `${entry}\n${second}`);
  assert(config);
  assert.equal(issueAcademySession(config, randomBytes(32).toString("base64url"), now), null);
  const session = issueAcademySession(config, student, now);
  assert(session);
  assert.equal(verifyAcademySession(config, session, now), true);
  assert.equal(verifyAcademySession(config, session, now + academySessionSeconds), false);
  assert.equal(verifyAcademySession(config, session.replace("student-01", "student-02"), now), false);
});

test("revocation and rotation invalidate old sessions", () => {
  const config = academyAccessConfig(secret, `${entry},${second}`);
  assert(config);
  const session = issueAcademySession(config, student, now);
  assert(session);
  const unrelated = issueAcademySession(config, other, now);
  assert(unrelated);
  const revoked = academyAccessConfig(secret, second);
  assert.equal(verifyAcademySession(revoked, session, now), false);
  assert.equal(verifyAcademySession(revoked, unrelated, now), true);
  assert.equal(verifyAcademySession(academyAccessConfig(secret, `student-01:${digest(other)}`), session, now), false);
  assert.equal(verifyAcademySession(academyAccessConfig(randomBytes(32).toString("hex"), entry), session, now), false);
});

test("bad configuration fails closed and destinations cannot point off-site", () => {
  assert.equal(academyAccessConfig(undefined, entry), null);
  assert.equal(academyAccessConfig(secret, ""), null);
  assert.equal(academyAccessConfig(secret, `${entry},${entry}`), null);
  assert.equal(academyAccessConfig(secret, `${entry},student-02:${digest(student)}`), null);
  assert.equal(verifyAcademySession(null, "anything", now), false);
  assert.equal(academyMemberPath(academyDestination("https://example.com")), "/academy/studio");
  assert.equal(academyMemberPath(academyDestination("clinic")), "/academy/resilient-clinic");
});

test("email sessions remember a browser for 30 days and use a distinct member scope", async () => {
  const { issueVerifiedAcademySession, academyEmailSessionSeconds } = await import("./academy-access.ts");
  const secret = "a".repeat(64);
  const digest = "b".repeat(64);
  const member = "mail-7b91b285-692d-4268-ba57-21885eeccb4a";
  const config = academyAccessConfig(secret, `${member}:${digest}`);
  assert.ok(config);
  const now = 1_800_000_000;
  const value = issueVerifiedAcademySession(config, member, now);
  assert.ok(value);
  assert.equal(verifyAcademySession(config, value, now + 86400), true);
  assert.equal(verifyAcademySession(config, value, now + academyEmailSessionSeconds), false);
  assert.equal(verifyAcademySession(academyAccessConfig(secret, `${member}:${"c".repeat(64)}`), value, now), false);
  assert.equal(issueVerifiedAcademySession(config, "legacy", now), null);
});
