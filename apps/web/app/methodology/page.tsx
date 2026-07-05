import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Methodology — how PesaRoute computes its numbers",
  description:
    "How PesaRoute simulations work: published rates, fees and withholding tax applied, review-status labels, and why every result is an educational estimate — never advice.",
  alternates: { canonical: "/methodology" }
};

export default function MethodologyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <p className="text-caption font-semibold uppercase tracking-[0.08em] text-primary">Trust</p>
      <h1 className="mt-2 text-title font-bold text-textPrimary">Methodology</h1>
      <p className="mt-3 text-body text-textSecondary">
        Every number PesaRoute shows is computed the same way for every product, from published inputs, with the
        assumptions stated. This page explains the method in plain language.
      </p>

      <section className="mt-8">
        <h2 className="text-heading font-bold text-textPrimary">Where the inputs come from</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          Rates and terms are taken from official, citable sources: provider fact sheets and published yields, Central
          Bank of Kenya publications (for Treasury bill and bond auctions), and providers&rsquo; own disclosed fees and
          minimums. Each product records its source, which is shown alongside the number. See{" "}
          <Link href="/sources" className="font-semibold text-primary hover:underline">
            Sources
          </Link>{" "}
          for the full list.
        </p>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">How simulations are computed</h2>
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-body leading-relaxed text-textSecondary">
          <li>
            <span className="font-semibold text-textPrimary">Start from the published rate</span> for the product — a
            fund&rsquo;s latest yield, an auction&rsquo;s accepted rate, a SACCO&rsquo;s declared dividend.
          </li>
          <li>
            <span className="font-semibold text-textPrimary">Apply the product&rsquo;s own mechanics</span> — monthly
            compounding for MMFs, discount pricing for T-bills, contribution-based dividends for SACCOs.
          </li>
          <li>
            <span className="font-semibold text-textPrimary">Subtract disclosed fees and applicable tax</span> — including
            withholding tax on interest income at the prevailing statutory rate — so results reflect take-home, not
            headline yield.
          </li>
          <li>
            <span className="font-semibold text-textPrimary">State the assumptions</span> — timeline, rate held constant
            unless you choose a custom rate, and any product-specific caveats shown with the result.
          </li>
        </ul>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">What “educational estimate” means</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          A simulation is a projection from today&rsquo;s published inputs — not a promise. Rates change, dividends are
          declared after the fact, and past performance does not guarantee anything. That is why every result carries the
          stamp <em>“Educational estimate — not advice”</em> and why we ask you to verify with the provider or regulator
          before investing.
        </p>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">What we never do</h2>
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-body leading-relaxed text-textSecondary">
          <li>Rank a “best” product — we show the same facts for every product and let you decide.</li>
          <li>Accept payment to alter a rate, a risk label, or a comparison. Sponsored placement is labelled and never changes data.</li>
          <li>Hold or move your money, or execute an investment.</li>
        </ul>
      </section>

      <p className="mt-9 rounded-card border border-border bg-surfaceSubtle p-4 text-small text-textSecondary">
        Related: <Link href="/sources" className="font-semibold text-primary hover:underline">Sources</Link> ·{" "}
        <Link href="/data-freshness" className="font-semibold text-primary hover:underline">Data freshness</Link> ·{" "}
        <Link href="/disclaimers" className="font-semibold text-primary hover:underline">Disclaimers</Link>
      </p>
      <p className="mt-4 text-caption text-textTertiary">Last updated: 5 July 2026</p>
    </div>
  );
}
