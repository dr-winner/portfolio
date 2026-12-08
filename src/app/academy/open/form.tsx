"use client";

import { useEffect, useRef, useState } from "react";

export function AcademyOpenForm({ destination }: { destination: "studio" | "clinic" }) {
  const [token, setToken] = useState<string | null>(null);
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  useEffect(() => {
    const reset = () => { submitting.current = false; setPending(false); };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  useEffect(() => {
    const fragment = window.location.hash.slice(1);
    setToken((prior) => prior ?? (/^[A-Za-z0-9_-]{43}$/.test(fragment) ? fragment : ""));
    if (fragment) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  if (token === null) return <p role="status">Checking the link…</p>;
  if (!token) return <p role="status">This link is missing or invalid. Request a new one below.</p>;
  return (
    <form className="aw-form" action="/academy/redeem" method="post" onSubmit={(event) => {
      if (submitting.current) { event.preventDefault(); return; }
      submitting.current = true;
      setPending(true);
    }}>
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="next" value={destination} />
      <button className="aw-button" type="submit" disabled={pending}>{pending ? "Opening…" : "Open the Academy"}</button>
    </form>
  );
}
