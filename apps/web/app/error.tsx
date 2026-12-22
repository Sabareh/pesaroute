"use client";

import { useEffect } from "react";

import { BrandLogo } from "./components/BrandLogo";

export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-page px-5 py-16 text-center">
      <div className="max-w-md">
        <BrandLogo className="mx-auto h-10 w-auto" priority />
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-textTertiary">Page interrupted</p>
        <h1 className="mt-2 text-2xl font-semibold text-textPrimary">This page could not finish loading</h1>
        <p className="mt-3 text-sm leading-6 text-textSecondary">
          Your saved information has not been changed. Try this page again, or return to learning while the connection recovers.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center rounded-[4px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark"
          >
            Try again
          </button>
          <a
            href="/learn"
            className="inline-flex min-h-11 items-center justify-center rounded-[4px] border border-border bg-surface px-5 text-sm font-semibold text-textPrimary transition hover:bg-surfaceSubtle"
          >
            Back to learning
          </a>
        </div>
      </div>
    </main>
  );
}
