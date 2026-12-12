// Read-only smoke test for a running production build or the live portfolio.
// Usage: node scripts/check-portfolio.mjs [origin]
import assert from "node:assert/strict";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
async function get(path) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, path);
  return response;
}

const sitemap = await (await get("/sitemap.xml")).text();
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url));
assert(pages.length, "No public pages found");
for (const path of ["/", "/work", "/about", "/contact", "/security", "/release-room", "/merge-room"]) {
  assert(pages.some((page) => page.pathname === path), path + " missing from sitemap");
}

assert(!pages.some((page) => page.pathname.startsWith("/academy")), "Academy must stay out of the sitemap");
pages.push(new URL("/academy", pages[0]));

const images = new Set();
for (const page of pages) {
  const response = await get(page.pathname);
  assert.equal(new URL(response.url).pathname, page.pathname, "Redirected sitemap entry");
  const html = await response.text();
  const tags = Object.fromEntries(
    [...html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g)].map(([, key, value]) => [key, value]),
  );
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, page.pathname + " heading");
  assert(tags.description, page.pathname + " missing description");
  assert.equal(tags.robots?.includes("noindex"), page.pathname === "/academy", page.pathname + " indexing");
  for (const url of [canonical, tags["og:url"]]) {
    assert(url && new URL(url).href === page.href, page.pathname + " wrong canonical or share URL");
  }
  const image = new URL(tags["og:image"]);
  assert.equal(image.origin, page.origin);
  assert.equal(new URL(tags["twitter:image"]).pathname, image.pathname);
  assert(!images.has(image.pathname), page.pathname + " reused a share image");
  images.add(image.pathname);
  const preview = await get(image.pathname + image.search);
  assert.match(preview.headers.get("content-type") ?? "", /^image\/png/);
  const png = Buffer.from(await preview.arrayBuffer());
  assert.equal(png.readUInt32BE(16), 1200, image.pathname);
  assert.equal(png.readUInt32BE(20), 630, image.pathname);
}
console.log("Checked " + pages.length + " public pages and their share images on " + base.origin);
