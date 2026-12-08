import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import postgres from "postgres";

const database = new URL(process.env.ACADEMY_TEST_DATABASE_URL ?? "");
assert.match(database.protocol, /^postgres(?:ql)?:$/);
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(database.hostname));
assert.equal(database.pathname, "/academy_waitlist_test");
const schema = `approval_${randomBytes(8).toString("hex")}`;
database.searchParams.set("search_path", schema);
const sql = postgres(database.href, { max: 1, prepare: false });
const tmp = await mkdtemp(join(tmpdir(), "academy-mail-"));
const outbox = join(tmp, "outbox");
const mock = join(tmp, "mock.mjs");
const base = "http://127.0.0.1:3037";
const ownerCode = randomBytes(32).toString("base64url");
const email = "new-member@example.invalid";
const unknown = "unknown-member@example.invalid";
let app;

const digest = (x) => createHash("sha256").update(x).digest("hex");
const req = (path, init) => fetch(base + path, { redirect: "manual", ...init });
const form = (path, body) => req(path, { method: "POST", headers: { origin: base }, body: new URLSearchParams(body) });
const cookie = (response) => (response.headers.get("set-cookie") ?? "").split(";")[0];
const pathFrom = (response) => response.headers.get("location");
const mailbox = async () => (await readFile(outbox, "utf8")).trim().split("\n").filter(Boolean).map((line) => JSON.parse(line));
async function waitFor(check) {
  for (let attempt = 0; attempt < 40; attempt++) {
    if (await check()) return;
    await delay(150);
  }
  assert.fail("Timed out waiting for the local Academy test.");
}
const submit = (intent, address = email) => form("/academy/request-access", { intent, email: address, next: "clinic" });
const gate = "/academy/resilient-clinic";
const returnLink = "/academy/access?next=clinic";

try {
  await sql`CREATE SCHEMA ${sql(schema)}`;
  for (const name of ["001_academy_waitlist.sql", "002_academy_email_links.sql"]) {
    await sql.unsafe(await readFile(new URL(`../migrations/${name}`, import.meta.url), "utf8"));
  }
  await writeFile(outbox, "", { mode: 0o600 });
  await writeFile(mock, `
    import { appendFile } from "node:fs/promises";
    const original = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
      if (String(input?.url ?? input) !== "https://api.resend.com/emails") return original(input, init);
      const mail = JSON.parse(init.body);
      if (!mail.to.every(address => address.endsWith("@example.invalid"))) throw new Error("Only synthetic recipients allowed");
      await appendFile(process.env.ACADEMY_TEST_OUTBOX, JSON.stringify(mail) + "\\n");
      return new Response("{}", {status: 200});
    };`);
  app = spawn(process.execPath, ["--import", mock, "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "3037"], {
    stdio: "inherit",
    env: { ...process.env, ACADEMY_DATABASE_URL: database.href, ACADEMY_SESSION_SECRET: randomBytes(32).toString("hex"),
      ACADEMY_ADMIN_CODE_DIGEST: digest(ownerCode), ACADEMY_EMAIL_FROM: "academy@example.invalid", ACADEMY_EMAIL_LINKS: "1",
      ACADEMY_RESEND_API_KEY: "local-mock-only", ACADEMY_TEST_OUTBOX: outbox },
  });
  await waitFor(async () => { try { return (await req(returnLink)).ok; } catch { return false; } });
  const initial = await req(gate);
  assert.equal(initial.status, 307);
  assert.equal(pathFrom(initial), returnLink);
  assert.match(await (await req(returnLink)).text(), /Already approved\? Sign in/);

  const apply = await submit("apply");
  assert.equal(apply.status, 303);
  assert.match(await (await req(pathFrom(apply), { headers: { cookie: cookie(apply) } })).text(), /Access request received/);
  const [pending] = await sql`SELECT id, status FROM academy_waitlist_requests WHERE email = ${email}`;
  assert.equal(pending.status, "pending");
  const pendingSignIn = await submit("sign-in");
  assert.equal(pendingSignIn.status, 303);
  assert.equal(pathFrom(await submit("sign-in", unknown)), pathFrom(pendingSignIn));
  await delay(500);
  assert.equal((await mailbox()).length, 0);
  assert.equal((await sql`SELECT id FROM academy_waitlist_requests WHERE email = ${unknown}`).length, 0);
  assert.equal((await req(gate, { headers: { cookie: cookie(pendingSignIn) } })).status, 307);

  const ownerLogin = await form("/academy/admin/sign-in", { code: ownerCode });
  const adminCookie = cookie(ownerLogin);
  assert.ok(adminCookie);
  const admin = (action, authCookie = adminCookie) => req("/academy/admin/requests", {
    method: "POST", headers: { origin: base, cookie: authCookie, "Content-Type": "application/json" },
    body: JSON.stringify({ action, id: pending.id }),
  });
  assert.equal((await admin("approve", "")).status, 401);
  const approved = await admin("approve");
  assert.deepEqual(await approved.json(), { status: "approved", emailQueued: true });
  assert.equal((await mailbox()).length, 1);
  assert.match((await mailbox())[0].subject, /approved/);

  // Even an already-approved address never gets a sign-in link from the application form.
  assert.equal(pathFrom(await submit("apply")), pathFrom(apply));
  await delay(500);
  assert.equal((await mailbox()).length, 1);
  assert.equal(pathFrom(await submit("sign-in")), pathFrom(pendingSignIn));
  await waitFor(async () => (await mailbox()).length === 2);
  const returning = (await mailbox())[1];
  assert.match(returning.subject, /sign-in link/);
  const token = new URL(returning.text.match(/https:\/\/\S+/)[0]).hash.slice(1);
  const redeem = await form("/academy/redeem", { token, next: "clinic" });
  assert.equal(pathFrom(redeem), gate);
  const memberCookie = cookie(redeem);
  assert.ok(memberCookie);
  assert.equal((await req(gate, { headers: { cookie: memberCookie } })).status, 200);
  assert.equal((await admin("revoke")).status, 200);
  assert.equal((await req(gate, { headers: { cookie: memberCookie } })).status, 307);
  console.log("Academy HTTP verified: pending stays private, application never emails, approval sends, approved return works, revocation takes effect.");
} finally {
  if (app && app.exitCode === null && app.signalCode === null) {
    const stop = once(app, "exit");
    app.kill();
    await stop;
  }
  try { await sql`DROP SCHEMA IF EXISTS ${sql(schema)} CASCADE`; }
  finally { await sql.end(); await rm(tmp, { recursive: true, force: true }); }
}
