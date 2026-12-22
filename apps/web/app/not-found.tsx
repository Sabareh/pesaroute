import Link from "next/link";

import { BrandLogo } from "./components/BrandLogo";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-page px-5 py-16 text-center">
      <div className="max-w-md">
        <BrandLogo className="mx-auto h-10 w-auto" />
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-textTertiary">Page not found</p>
        <h1 className="mt-2 text-2xl font-semibold text-textPrimary">That route is not available</h1>
        <p className="mt-3 text-sm leading-6 text-textSecondary">The page may have moved, or the link may be incomplete.</p>
        <Link href="/learn" className="mt-6 inline-flex min-h-10 items-center justify-center rounded-[4px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">
          Back to learning
        </Link>
      </div>
    </main>
  );
}
