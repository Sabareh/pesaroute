import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Disclaimers — what PesaRoute is and is not",
  description:
    "PesaRoute is educational: no investment advice, no guarantees, no money handling, no product rankings. Read the boundaries in plain language.",
  alternates: { canonical: "/disclaimers" }
};

export default function DisclaimersPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <p className="text-caption font-semibold uppercase tracking-[0.08em] text-primary">Trust</p>
      <h1 className="mt-2 text-title font-bold text-textPrimary">Disclaimers</h1>
      <p className="mt-3 text-body text-textSecondary">The boundaries, stated plainly.</p>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">Educational, not advice</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          PesaRoute provides financial education, comparison tools, and simulations. Nothing on this platform is
          investment advice, a recommendation, or a solicitation to buy any product. Simulation outputs are educational
          estimates from stated inputs, which may include illustrative assumptions. Actual outcomes can differ.
          Independently check a professional&rsquo;s credentials before seeking advice specific to your situation.
          Professional listings in this demo do not provide a booking or paid review service.
        </p>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">No guarantees</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          No investment is risk-free and no return is guaranteed — by us or anyone honest. Rates change, dividends are
          declared after the fact, land can lose value or liquidity, and past performance does not predict the future.
        </p>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">No money handling</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          PesaRoute does not hold client funds, execute transactions, or operate as a bank, broker, fund manager, or
          payment intermediary for investments. When you decide to invest, you transact directly with the provider — and
          should verify their identity, licence, and terms first.
        </p>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">No rankings, labelled sponsorship</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          We do not rank a “best” product or provider. Comparisons show the same reviewable facts for every product.
          Any paid placement is clearly labelled “Sponsored” and never alters data, rates, risk labels, or comparison
          results (see <Link href="/methodology" className="font-semibold text-primary hover:underline">Methodology</Link>).
        </p>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">Verify before you act</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          Always confirm current rates, fees, and terms with the provider, and licensing with the relevant regulator
          (CMA, SASRA, RBA, CBK), before moving money. For land, complete the full due-diligence route — including a
          registry title search and professional review — before paying any deposit.
        </p>
      </section>

      <p className="mt-9 rounded-card border border-border bg-surfaceSubtle p-4 text-small text-textSecondary">
        Related: <Link href="/terms" className="font-semibold text-primary hover:underline">Terms</Link> ·{" "}
        <Link href="/privacy" className="font-semibold text-primary hover:underline">Privacy</Link> ·{" "}
        <Link href="/sources" className="font-semibold text-primary hover:underline">Sources</Link>
      </p>
      <p className="mt-4 text-caption text-textTertiary">Last updated: 5 July 2026</p>
    </div>
  );
}
