import test from "node:test";
import assert from "node:assert/strict";
import { academyEmailSettings, digestAcademyLink, newAcademyEmailLink, sendAcademyEmail } from "./academy-email.ts";

test("approval mail points to the fixed Academy origin, with a private fragment and one-use copy", async () => {
  const { token, digest } = newAcademyEmailLink();
  assert.equal(digest, digestAcademyLink(token));
  assert.notEqual(digest, token);
  const transport: typeof fetch = async (url, init) => {
    assert.equal(url, "https://api.resend.com/emails");
    const message = JSON.parse(String(init?.body));
    assert.deepEqual(message.to, ["learner@example.invalid"]);
    assert.match(message.subject, /approved/);
    const link = new URL(message.text.match(/https:\/\/\S+/)[0]);
    assert.equal(link.origin, "https://duvorrichardwinner.me");
    assert.equal(link.pathname, "/academy/open");
    assert.equal(link.searchParams.get("next"), "clinic");
    assert.equal(link.hash, "#" + token);
    assert.doesNotMatch(link.search, new RegExp(token));
    assert.match(message.text, /works once and expires in 48 hours/);
    assert.equal(new Headers(init?.headers).get("idempotency-key"), `academy/${digest}`);
    return new Response(null, { status: 200 });
  };
  await sendAcademyEmail({ apiKey: "test", from: "academy@example.invalid" }, "learner@example.invalid", token, "clinic", true, transport);
  await assert.rejects(sendAcademyEmail({ apiKey: "test", from: "academy@example.invalid" }, "learner@example.invalid", token, "clinic", false,
    async () => new Response(null, { status: 429 })), /not accepted/);
});

test("the Marketplace key is recognized, but the cutover still requires a sender and explicit opt-in", () => {
  const keys = ["ACADEMY_EMAIL_LINKS", "ACADEMY_EMAIL_FROM", "RESEND_API_KEY", "ACADEMY_RESEND_API_KEY"] as const;
  const original = keys.map((key) => process.env[key]);
  try {
    for (const key of keys) delete process.env[key];
    process.env.RESEND_API_KEY = "marketplace-key";
    process.env.ACADEMY_EMAIL_FROM = "academy@example.invalid";
    assert.equal(academyEmailSettings(), null);
    process.env.ACADEMY_EMAIL_LINKS = "1";
    assert.deepEqual(academyEmailSettings(), { from: "academy@example.invalid", apiKey: "marketplace-key" });
    process.env.ACADEMY_RESEND_API_KEY = "dedicated-key";
    assert.equal(academyEmailSettings()?.apiKey, "dedicated-key");
    delete process.env.ACADEMY_EMAIL_FROM;
    assert.equal(academyEmailSettings(), null);
  } finally {
    for (const [index, key] of keys.entries()) {
      if (original[index] === undefined) delete process.env[key];
      else process.env[key] = original[index];
    }
  }
});
