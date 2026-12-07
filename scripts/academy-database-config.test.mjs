import test from "node:test";
import assert from "node:assert/strict";
import { academyDatabaseSettings } from "../src/lib/academy-database-config.mjs";

const fallback = {
  VERCEL_ENV: "production",
  ACADEMY_USE_PORTFOLIO_DATABASE: "1",
  DATABASE_URL: "postgres://example:example@ep-example.neon.tech/portfolio?schema=portfolio&sslmode=require&pgbouncer=true",
};

test("portfolio reuse is explicit, production-only, and stays in its own Neon schema", () => {
  assert.equal(academyDatabaseSettings({ ...fallback, VERCEL_ENV: "preview" }), null);
  assert.equal(academyDatabaseSettings({ ...fallback, ACADEMY_USE_PORTFOLIO_DATABASE: "0" }), null);
  assert.equal(academyDatabaseSettings({ ...fallback, DATABASE_URL: fallback.DATABASE_URL.replace("schema=portfolio", "schema=public") }), null);
  assert.equal(academyDatabaseSettings({ ...fallback, DATABASE_URL: fallback.DATABASE_URL.replace(".neon.tech", ".example.org") }), null);
  const settings = academyDatabaseSettings(fallback);
  assert.equal(settings.table, "portfolio.academy_waitlist_requests");
  const url = new URL(settings.url);
  assert.equal(url.searchParams.get("sslmode"), "verify-full");
  assert.equal(url.searchParams.has("schema"), false);
  assert.equal(url.searchParams.has("pgbouncer"), false);
});

test("dedicated Academy config remains the default, and invalid config fails closed", () => {
  assert.equal(academyDatabaseSettings({ ...fallback, ACADEMY_DATABASE_URL: "invalid" }), null);
  const url = "postgres://localhost/academy";
  assert.deepEqual(academyDatabaseSettings({ ...fallback, ACADEMY_DATABASE_URL: url }), {
    url, table: "academy_waitlist_requests", portfolio: false,
  });
});
