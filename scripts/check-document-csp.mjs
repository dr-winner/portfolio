import assert from "node:assert/strict";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3030");
const sitemap = await fetch(new URL("/sitemap.xml", base));
assert.equal(sitemap.status, 200, "Could not load sitemap");
const paths = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  ([, url]) => new URL(url).pathname,
);
for (const representative of ["/", "/work", "/contact", "/merge-room", "/release-room"]) {
  assert(paths.includes(representative), `Missing coverage for ${representative}`);
}

async function checkDocument(path) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  assert.equal(response.status, 200, `Expected a page at ${path}`);

  const policy = response.headers.get("content-security-policy") ?? "";
  const scriptsDirective = policy.split(";").map((part) => part.trim()).find((part) => part.startsWith("script-src "));
  assert(scriptsDirective, `Missing script policy on ${path}`);
  const nonce = scriptsDirective.match(/'nonce-([^']+)'/)?.[1];
  assert(nonce && scriptsDirective.includes("'strict-dynamic'"), `Missing strict nonce policy on ${path}`);
  assert(!/'unsafe-(?:inline|eval)'/.test(scriptsDirective), `Unexpected permissive script policy on ${path}`);

  const scripts = [...(await response.text()).matchAll(/<script\b([^>]*)>/gi)]
    .map(([, attributes]) => attributes)
    .filter((attributes) => !/\btype=["']application\/(?:ld\+)?json["']/i.test(attributes));
  assert(scripts.length > 0, `Missing framework scripts on ${path}`);
  for (const attributes of scripts) {
    assert.equal(attributes.match(/\bnonce=["']([^"']+)["']/i)?.[1], nonce, `A script on ${path} would be blocked`);
  }
  return nonce;
}

// Academy discovery is footer-only, but non-sitemap documents still need CSP coverage.
const documents = new Set([...paths, "/academy", "/academy/access", "/academy/access?mode=sign-in"]);
for (const path of documents) await checkDocument(path);
const [first, second] = await Promise.all([checkDocument("/work"), checkDocument("/work")]);
assert.notEqual(first, second, "Repeated document requests reused the same nonce");
console.log(`Strict CSP and script nonces verified for ${documents.size} routes.`);
