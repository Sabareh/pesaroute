import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Data review - how PesaRoute keeps rates honest",
  description:
    "What PesaRoute review-status labels mean, how often rates are checked, and why we flag old data instead of pretending it is current.",
  alternates: { canonical: "/data-freshness" }
};

const LABELS: Array<{ tone: string; dot: string; name: string; meaning: string }> = [
  {
    tone: "text-primary",
    dot: "bg-accent",
    name: "Recently checked",
    meaning: "The rate matches the latest publication we reviewed. Use it as a starting point, then verify before investing."
  },
  {
    tone: "text-amber",
    dot: "bg-warning",
    name: "Needs recheck",
    meaning: "The provider or regulator may have newer figures. Treat the number as indicative and check before deciding."
  },
  {
    tone: "text-danger",
    dot: "bg-danger",
    name: "Out of date",
    meaning: "The data is old enough that we no longer consider it decision-grade. Simulations still run for learning, but the result is clearly flagged."
  }
];

export default function DataFreshnessPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <p className="text-caption font-semibold uppercase tracking-[0.08em] text-primary">Trust</p>
      <h1 className="mt-2 text-title font-bold text-textPrimary">Data review</h1>
      <p className="mt-3 text-body text-textSecondary">
        A rate is only as good as its date. Rather than quietly reusing old numbers, PesaRoute shows when a rate was
        reviewed and when users should verify it again.
      </p>

      <section className="mt-8">
        <h2 className="text-heading font-bold text-textPrimary">Review labels</h2>
        <div className="mt-4 flex flex-col gap-3">
          {LABELS.map((label) => (
            <div key={label.name} className="flex items-start gap-3 rounded-card border border-border bg-surface p-4 shadow-card">
              <span className={`mt-1 inline-block h-3 w-3 flex-none rounded-full ${label.dot}`} aria-hidden />
              <div>
                <p className={`text-small font-bold ${label.tone}`}>{label.name}</p>
                <p className="mt-1 text-small leading-relaxed text-textSecondary">{label.meaning}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-heading font-bold text-textPrimary">How reviews work</h2>
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-body leading-relaxed text-textSecondary">
          <li>
            Catalog data is checked on a schedule from the references listed on the{" "}
            <Link href="/sources" className="font-semibold text-primary hover:underline">
              Sources page
            </Link>
            , with rate-sensitive products checked most often.
          </li>
          <li>Each product records the timestamp of its last confirmed update, visible on its page.</li>
          <li>Review thresholds vary by product type: an MMF yield ages in days; a SACCO dividend is annual by nature.</li>
          <li>When a reference stops publishing, the product is flagged rather than silently frozen.</li>
        </ul>
      </section>

      <p className="mt-9 rounded-card border border-border bg-surfaceSubtle p-4 text-small text-textSecondary">
        See review status on any product in the{" "}
        <Link href="/marketplace/products" className="font-semibold text-primary hover:underline">
          marketplace
        </Link>
        . Method details:{" "}
        <Link href="/methodology" className="font-semibold text-primary hover:underline">
          Methodology
        </Link>
        .
      </p>
      <p className="mt-4 text-caption text-textTertiary">Last updated: 5 July 2026</p>
    </div>
  );
}
