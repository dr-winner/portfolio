// Server-only configuration. Keep the explicitly dedicated DSN as the default.
export function academyDatabaseSettings(env = process.env) {
  const dedicated = env.ACADEMY_DATABASE_URL?.trim();
  if (dedicated) {
    try {
      const url = new URL(dedicated);
      if (["postgres:", "postgresql:"].includes(url.protocol) && url.hostname) {
        return { url: dedicated, table: "academy_waitlist_requests", portfolio: false };
      }
    } catch {
      // A malformed dedicated URL should never fall back to a different database.
    }
    return null;
  }

  if (env.VERCEL_ENV !== "production" || env.ACADEMY_USE_PORTFOLIO_DATABASE !== "1") return null;
  try {
    const url = new URL(env.DATABASE_URL ?? "");
    if (!["postgres:", "postgresql:"].includes(url.protocol) ||
        !url.hostname.endsWith(".neon.tech") ||
        url.searchParams.get("schema") !== "portfolio") return null;
    // Prisma's adapter flags are not PostgreSQL startup parameters.
    for (const flag of ["schema", "pgbouncer", "connection_limit", "pool_timeout", "statement_cache_size"]) {
      url.searchParams.delete(flag);
    }
    url.searchParams.set("sslmode", "verify-full");
    return { url: url.toString(), table: "portfolio.academy_waitlist_requests", portfolio: true };
  } catch {
    return null;
  }
}
