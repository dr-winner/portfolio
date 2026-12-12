"use client";

import { useEffect, useState } from "react";

type RequestStatus = "pending" | "approved" | "revoked";
type AcademyRequest = { id: string; email: string; status: RequestStatus; createdAt: string };
type QueueAction = "approve" | "rotate" | "resend" | "revoke";

const buttonClass = "min-h-11 rounded-lg border border-[#788acd] bg-white px-3 text-sm font-semibold text-[#213ca8] hover:bg-[#edf2ff] disabled:opacity-60";
const formatter = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function AcademyAdminQueue({ initialRequests, emailLinks }: { initialRequests: AcademyRequest[]; emailLinks: boolean }) {
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState(initialRequests);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [invite, setInvite] = useState<{ email: string; code: string } | null>(null);

  useEffect(() => setReady(true), []);

  async function update(row: AcademyRequest, action: QueueAction) {
    if (busy) return;
    if (action !== "approve" && action !== "resend" && !window.confirm(action === "revoke"
      ? "Revoke Academy access for this applicant?"
      : "Replace this applicant’s current code? The previous code will stop working.")) return;

    setBusy(true);
    setFeedback("");
    try {
      const response = await fetch("/academy/admin/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, action }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await response.json() as { error?: string; status?: RequestStatus; code?: string; emailQueued?: boolean };
      if (!response.ok || !data.status || (action !== "revoke" && !emailLinks && !data.code)) {
        setFeedback(data.error || "Could not save the change.");
        return;
      }
      const status = data.status;
      setRows((prior) => prior.map((item) => item.id === row.id ? { ...item, status } : item));
      if (emailLinks && action !== "revoke") {
        setFeedback(data.emailQueued ? "Approved. The sign-in email was queued." : "Access approved, but the email couldn’t be sent. Use Send sign-in link to retry.");
      } else if (data.code) {
        setInvite({ email: row.email, code: data.code });
        setFeedback("New invite code ready. Copy it before leaving this page.");
      } else {
        setInvite((prior) => prior?.email === row.email ? null : prior);
        setFeedback("Access revoked.");
      }
    } catch {
      setFeedback("Could not save the change. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyCode() {
    if (!invite) return;
    try {
      await navigator.clipboard.writeText(invite.code);
      setFeedback("Code copied.");
    } catch {
      setFeedback("Clipboard unavailable. Select and copy the code from the field.");
    }
  }

  return (
    <section aria-labelledby="academy-admin-requests" className="mt-6 grid gap-4">
      <h2 id="academy-admin-requests" className="text-2xl font-bold">Access requests <span className="text-base font-medium text-[#555f7e]">({rows.length})</span></h2>
      <p role="status" className="text-sm font-medium text-[#344670]">{feedback}</p>
      {invite && (
        <section aria-label="New invite code" className="grid gap-3 rounded-xl border border-[#9baff4] bg-[#edf2ff] p-5">
          <p className="text-sm font-semibold">Invite for <span className="break-all">{invite.email}</span></p>
          <label htmlFor="academy-admin-new-code" className="text-sm">Access code (shown once)</label>
          <input id="academy-admin-new-code" type="text" readOnly value={invite.code}
            autoComplete="off" spellCheck={false} className="min-h-11 w-full rounded-lg border border-[#8798cc] bg-white px-3 font-mono text-sm"
            onFocus={(event) => event.currentTarget.select()} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass} onClick={copyCode}>Copy code</button>
            <button type="button" className={buttonClass} onClick={() => { setInvite(null); setFeedback("Code hidden."); }}>Hide code</button>
          </div>
          <p className="text-sm text-[#455272]">Share it privately with the applicant. No email was sent.</p>
        </section>
      )}
      {rows.length === 0 ? <p className="rounded-xl border border-[#cdd4ed] bg-white p-5 text-sm">No access requests yet.</p> : (
        <ul className="grid gap-3">
          {rows.map((row) => {
            const date = new Date(row.createdAt);
            return (
              <li key={row.id} className="grid gap-3 rounded-xl border border-[#cdd4ed] bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <p className="break-all text-sm font-semibold">{row.email}</p>
                  <p className="mt-1 text-xs text-[#505976]">
                    <span className="mr-2 inline-block rounded bg-[#edf2ff] px-2 py-1 font-semibold capitalize">{row.status}</span>
                    {Number.isNaN(date.getTime()) ? null : <time dateTime={date.toISOString()}>{formatter.format(date)}</time>}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {row.status === "approved" ? (
                    <>
                      <button disabled={!ready || busy} className={buttonClass} type="button" onClick={() => update(row, emailLinks ? "resend" : "rotate")}>{emailLinks ? "Send sign-in link" : "Rotate code"}</button>
                      <button disabled={!ready || busy} className={buttonClass} type="button" onClick={() => update(row, "revoke")}>Revoke access</button>
                    </>
                  ) : row.status === "pending" ? (
                    <button disabled={!ready || busy} className={buttonClass} type="button" onClick={() => update(row, "approve")}>Approve</button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
