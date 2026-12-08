import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3030");
const code = process.env.TEST_ACADEMY_INVITE;
const check = (path, init) => fetch(new URL(path, base), { redirect: "manual", ...init });
const location = (response) => new URL(response.headers.get("location"), base);
const submit = (path, values, origin = base.origin, cookie = "") =>
  check(path, { method: "POST", headers: { origin, cookie }, body: new URLSearchParams(values) });

for (const [path, next] of [["/academy/studio", "studio"], ["/academy/resilient-clinic", "clinic"]]) {
  for (const headers of [{}, { RSC: "1", "Next-Router-Prefetch": "1" }]) {
    const result = await check(path, { headers });
    if (headers.RSC && result.status === 200) {
      assert.match(result.headers.get("content-type"), /text\/x-component/);
    } else {
      assert.equal(result.status, 307);
      assert.equal(location(result).pathname, "/academy/access");
      assert.equal(location(result).searchParams.get("next"), next);
    }
    assert.match(result.headers.get("cache-control"), /no-store/);
    assert.doesNotMatch(await result.text(), /Work through a system|Make the calls|Foundations & Trust Boundaries|appointment assistant needs record details/);
  }
}

const publicPage = await check("/academy");
assert.equal(publicPage.status, 200);
const landing = await publicPage.text();
assert.match(landing, /One program, two stages/);
assert.doesNotMatch(landing, /Student sign-in|name="code"|mailto:|email Richard to ask for an invite/i);
assert.match(landing, /href="(?:#program|\/academy\/access)"/);
const access = await check("/academy/access");
assert.equal(access.status, 200);
const entry = await access.text();
assert.match(entry, /Academy access/);
assert.match(entry, /class="aw-brand"/);
assert.doesNotMatch(entry, /href="\/"|mailto:|email Richard to ask for an invite/i);
// Keep Academy discoverable from the public portfolio footer, not from headers or page CTAs.
const academyLink = /<a\b[^>]*\bhref=["']\/(?:academy|mentorship)(?=[/?"'#])[^>]*>/gi;
for (const path of ["/", "/work", "/about", "/contact", "/security", "/merge-room", "/release-room", "/work/healthcare-portal-pentest-lab"]) {
  const response = await check(path);
  assert.equal(response.status, 200, `Expected a public page at ${path}`);
  const html = await response.text();
  const footers = [...html.matchAll(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi)];
  assert.equal(footers.flatMap(([footer]) => [...footer.matchAll(academyLink)]).length, 1, `Expected a single Academy link in the footer at ${path}`);
  assert.doesNotMatch(html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, ""), academyLink, `Unexpected Academy link outside the footer at ${path}`);
}

const sitemap = await check("/sitemap.xml");
assert.equal(sitemap.status, 200);
assert.doesNotMatch(await sitemap.text(), /<loc>[^<]*\/(?:academy|mentorship)(?:[/?#][^<]*)?<\/loc>/i);

// Lesson data belongs in authenticated responses, not public bundles.
async function scan(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) await scan(file);
    else if (entry.name.endsWith(".js")) {
      const bundle = await readFile(file, "utf8");
      for (const phrase of [
        "Foundations & Trust Boundaries",
        "Spot the Multi-Tenant Authorization Flaw",
        "OWASP AppSec Top 10 Production Rules",
        "A walk-in has arrived. The front desk has no current access decision",
      ]) assert(!bundle.includes(phrase), `Course material was bundled in ${file}`);
    }
  }
}
await scan(".next/static");

if (code) {
  const foreign = await submit("/academy/sign-in", { code }, "https://example.com");
  assert.equal(foreign.status, 400);
  assert.equal(foreign.headers.get("set-cookie"), null);
  const rejected = await submit("/academy/sign-in", { code: "wrong", next: "studio" });
  assert.equal(rejected.status, 303);
  assert.equal(location(rejected).searchParams.get("error"), "invalid");
  assert.equal(rejected.headers.get("set-cookie"), null);

  const signIn = await submit("/academy/sign-in", { code, next: "clinic" });
  assert.equal(signIn.status, 303);
  assert.equal(location(signIn).pathname, "/academy/resilient-clinic");
  const setCookie = signIn.headers.get("set-cookie") ?? "";
  assert.match(setCookie, /academy_member=.*Path=\/academy/i);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=lax/i);
  assert(!setCookie.includes(code));

  const cookie = setCookie.split(";")[0];
  for (const [path, title] of [["/academy/studio", /Work through a system/], ["/academy/resilient-clinic", /Make the calls/]]) {
    const result = await check(path, { headers: { cookie } });
    assert.equal(result.status, 200);
    assert.match(result.headers.get("cache-control"), /no-store/);
    const html = await result.text();
    assert.match(html, title);
    assert.doesNotMatch(html, /href="\/"/);
  }
  const out = await submit("/academy/sign-out", {}, base.origin, cookie);
  assert.equal(out.status, 303);
  assert.match(out.headers.get("set-cookie") ?? "", /Max-Age=0/i);
  assert.equal((await check("/academy/studio")).status, 307);
}
console.log("Academy access gate, public entry and private material delivery verified.");
