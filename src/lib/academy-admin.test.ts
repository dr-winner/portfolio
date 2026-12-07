import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  academyAdminConfig,
  academyAdminSessionSeconds,
  issueAcademyAdminSession,
  newAcademyInvite,
  verifyAcademyAdminSession,
} from "./academy-admin.ts";

test("admin code produces a bounded signed session that cannot survive digest rotation or tampering", () => {
  const now = 1700000000;
  const first = newAcademyInvite();
  const second = newAcademyInvite();
  const config = academyAdminConfig("17".repeat(32), first.digest);
  const session = issueAcademyAdminSession(config, first.code, now);
  assert.ok(session);
  assert.equal(issueAcademyAdminSession(config, second.code, now), null);
  assert.equal(verifyAcademyAdminSession(config, session, now + 1), true);
  assert.equal(verifyAcademyAdminSession(config, session, now + academyAdminSessionSeconds), false);
  assert.equal(verifyAcademyAdminSession(config, session.replace("academy-owner", "member-1"), now + 1), false);
  assert.equal(verifyAcademyAdminSession(academyAdminConfig("17".repeat(32), second.digest), session, now + 1), false);
});

test("invite codes have 32 random bytes and produce a separate SHA256 storage value", () => {
  const first = newAcademyInvite();
  const second = newAcademyInvite();
  assert.match(first.code, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(Buffer.from(first.code, "base64url").length, 32);
  assert.notEqual(first.code, second.code);
  assert.notEqual(first.code, first.digest);
  assert.equal(first.digest, createHash("sha256").update(first.code).digest("hex"));
});
