"use client";

import { useEffect } from "react";
import { reportError, startCounting } from "@/lib/count";

/**
 * When the frame itself fails (the root layout), nothing of the site is left to draw with: a plain
 * page in Maison's black and gold, in both languages, and the error written down.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    startCounting();
    const digest = error && typeof error === "object" && "digest" in error ? String((error as { digest: unknown }).digest) : undefined;
    reportError(error, "boundary", digest);
  }, [error]);
  const button = { font: "inherit", letterSpacing: "0.2em", textTransform: "uppercase" as const, fontSize: 12, padding: "12px 22px", cursor: "pointer", border: "1px solid #c9a961", textDecoration: "none" };
  return (
    <html lang="tr">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#0b0b0b", color: "#efe6d2", fontFamily: "Georgia, serif", textAlign: "center", padding: 24 }}>
        <title>Garnish</title>
        <main>
          <p style={{ letterSpacing: "0.4em", color: "#c9a961", fontSize: 13 }}>GARNISH</p>
          <h1 style={{ fontWeight: 400, fontStyle: "italic", fontSize: 32, margin: "12px 0" }}>Bir şeyler ters gitti</h1>
          <p style={{ color: "#a69d8a", margin: "0 0 28px" }}>Something went wrong. The bar is being tidied; try again in a moment.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" onClick={() => retry()} style={{ ...button, background: "#c9a961", color: "#0b0b0b" }}>
              Tekrar dene · <span lang="en">Try again</span>
            </button>
            {/* a full reload: the frame that failed is rebuilt from scratch */}
            <a href="/" style={{ ...button, color: "#c9a961" }}>
              Ana sayfa · <span lang="en">Home</span>
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
