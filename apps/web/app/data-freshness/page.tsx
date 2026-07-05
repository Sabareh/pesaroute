import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Data freshness — how PesaRoute keeps rates honest",
  description:
    "What the fresh / aging / stale labels mean, how often PesaRoute refreshes rates, and why we flag old data instead of pretending it's current.",
  alternates: { canonical: "/data-freshness" }
};

const LABELS: Array<{ tone: string; dot: string; name: string; meaning: string }> = [
  { tone: "text-primary", dot: "bg-accent", name: "Fresh", meaning: "The rate matches the source's latest publication and was checked recently. Safe to use as a starting point — still verify before investing." },
  { tone: "text-amber", dot: "bg-warning", name: "Aging", meaning: "The source may have published newer figures since our last refresh. Treat as indicative and check the provider before deciding." },
  { tone: "text-danger", dot: "bg-danger", name: "Stale", meaning: "The data is old enough that we no longer consider it decision-grade. Simulations still run for learning, but the staleness is flagged on the result." }
];

export default function DataFreshnessPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <p className="text-caption font-semibold uppercase tracking-[0.08em] text-primary">Trust</p>
      <h1 className="mt-2 text-title font-bold text-textPrimary">Data freshness</h1>
      <p className="mt-3 text-body text-textSecondary">
        A rate is only as good as its date. Rather than quietly reusing old numbers, PesaRoute stamps every rate with a
        freshness label and shows when and where it was last confirmed.
      </p>

      <section className="mt-8">
        <h2 className="text-heading font-bold text-textPrimary">The labels</h2>
        <div className="mt-4 flex flex-col gap-3">
          {LABELS.map((l) => (
            <div key={l.name} className="flex items-start gap-3 rounded-card border border-border bg-surface p-4 shadow-card">
              <span className={`mt-1 inline-block h-3 w-3 flex-none rounded-full ${l.dot}`} aria-hidden />
              <div>
                <p className={`text-small font-bold ${l.tone}`}>{l.name}</p>
                <p className="mt-1 text-small leading-relaxed text-textSecondary">{l.meaning}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-heading font-bold text-textPrimary">How refreshes work</h2>
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-body leading-relaxed text-textSecondary">
          <li>Catalog data is refreshed on a schedule from the sources listed on the <Link href="/sources" className="font-semibold text-primary hover:underline">Sources page</Link>, with rate-sensitive products checked most often.</li>
          <li>Each product records the timestamp of its last confirmed update — visible on its page.</li>
          <li>Freshness thresholds vary by product type: an MMF yield ages in days; a SACCO dividend is annual by nature and labelled accordingly.</li>
          <li>When a source stops publishing, the product is flagged rather than silently frozen.</li>
        </ul>
      </section>

      <p className="mt-9 rounded-card border border-border bg-surfaceSubtle p-4 text-small text-textSecondary">
        See freshness live on any product in the{" "}
        <Link href="/marketplace/products" className="font-semibold text-primary hover:underline">
          marketplace
        </Link>
        . Method details: <Link href="/methodology" className="font-semibold text-primary hover:underline">Methodology</Link>.
      </p>
      <p className="mt-4 text-caption text-textTertiary">Last updated: 5 July 2026</p>
    </div>
  );
}
