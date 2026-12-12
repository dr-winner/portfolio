"use client";

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "clamp(1.5rem,8vw,6rem)", margin: 0, minHeight: "100vh", background: "linear-gradient(112deg,#fdfbf5,#dce6ff)", color: "#101529" }}>
        <main><strong style={{ color: "#213fdd" }}>drWinner</strong>
        <h1>This page couldn’t load.</h1>
        <p>Reference {error.digest ?? "unknown"}.</p>
        <button type="button" style={{ padding: "14px 20px", border: 0, background: "#213fdd", color: "#fff", borderRadius: 8, cursor: "pointer" }} onClick={() => window.location.reload()}>Reload page</button></main>
      </body>
    </html>
  );
}
