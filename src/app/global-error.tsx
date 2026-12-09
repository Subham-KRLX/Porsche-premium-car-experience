"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#000", color: "#fff", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <h1 style={{ fontSize: 32, textTransform: "uppercase", letterSpacing: "0.05em" }}>Something went wrong</h1>
          <button onClick={reset} style={{ marginTop: 24, padding: "12px 28px", background: "#D5001C", color: "#fff", border: 0, textTransform: "uppercase", letterSpacing: "0.15em", fontWeight: 700, cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
