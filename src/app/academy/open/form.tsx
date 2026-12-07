"use client";

import { useEffect, useState } from "react";

export function AcademyOpenForm({ destination }: { destination: "studio" | "clinic" }) {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    const fragment = window.location.hash.slice(1);
    setToken((prior) => prior ?? (/^[A-Za-z0-9_-]{43}$/.test(fragment) ? fragment : ""));
    if (fragment) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  if (token === null) return <p role="status">Checking the link…</p>;
  if (!token) return <p role="status">This link is missing or invalid. Request a new one below.</p>;
  return (
    <form className="aw-form" action="/academy/redeem" method="post">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="next" value={destination} />
      <button className="aw-button" type="submit">Open the Academy</button>
    </form>
  );
}
