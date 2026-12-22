"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f6f7f4", color: "#111827", fontFamily: "Arial, sans-serif" }}>
        <main
          style={{
            alignItems: "center",
            display: "flex",
            justifyContent: "center",
            minHeight: "100vh",
            padding: "32px 20px",
            textAlign: "center"
          }}
        >
          <div style={{ maxWidth: 480 }}>
            <Image alt="PesaRoute" height={40} priority src="/brand/pesaroute-logo.png" style={{ height: 40, objectFit: "contain", width: "auto" }} width={160} />
            <p style={{ color: "#68736d", fontSize: 12, fontWeight: 700, letterSpacing: "0.12em", margin: "28px 0 0", textTransform: "uppercase" }}>
              PesaRoute interrupted
            </p>
            <h1 style={{ fontSize: 28, margin: "10px 0 0" }}>The app could not finish loading</h1>
            <p style={{ color: "#4b5563", fontSize: 16, lineHeight: 1.6, margin: "14px 0 0" }}>
              Your saved information has not been changed. Try again, or return to the PesaRoute home page.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 24 }}>
              <button
                type="button"
                onClick={reset}
                style={{ background: "#168a5b", border: 0, borderRadius: 4, color: "white", cursor: "pointer", fontSize: 15, fontWeight: 700, minHeight: 44, padding: "10px 20px" }}
              >
                Try again
              </button>
              <Link
                href="/"
                style={{ alignItems: "center", background: "white", border: "1px solid #d7ddd8", borderRadius: 4, color: "#111827", display: "inline-flex", fontSize: 15, fontWeight: 700, minHeight: 42, padding: "0 20px", textDecoration: "none" }}
              >
                Go to home
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
