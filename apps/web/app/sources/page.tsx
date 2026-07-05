import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sources — where PesaRoute's data comes from",
  description:
    "The official sources behind PesaRoute's rates and product data: CBK publications, provider fact sheets, and regulator registries — with freshness labels on every number.",
  alternates: { canonical: "/sources" }
};

const SOURCE_GROUPS: Array<{ title: string; body: string; items: string[] }> = [
  {
    title: "Government & regulator publications",
    body: "Primary sources for market-wide rates and licensing status.",
    items: [
      "Central Bank of Kenya (CBK) — Treasury bill & bond auction results, key rates",
      "Capital Markets Authority (CMA) — licensed collective investment schemes and advisers",
      "SASRA — regulated SACCO listings and reports",
      "Retirement Benefits Authority (RBA) — pension scheme oversight",
      "Kenya lands registries / Ardhisasa — land title verification (via the user's own searches)"
    ]
  },
  {
    title: "Provider disclosures",
    body: "Product-level rates, fees, and minimums come from what providers publish about their own products.",
    items: [
      "Fund fact sheets and published daily/effective yields",
      "Provider fee schedules, minimum investment terms, and withdrawal timelines",
      "SACCO annual reports and declared dividend/rebate announcements"
    ]
  }
];

export default function SourcesPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <p className="text-caption font-semibold uppercase tracking-[0.08em] text-primary">Trust</p>
      <h1 className="mt-2 text-title font-bold text-textPrimary">Sources</h1>
      <p className="mt-3 text-body text-textSecondary">
        PesaRoute does not invent numbers. Every rate, fee, and term in the catalog is tied to a citable source, and the
        source is named next to the number wherever it is used.
      </p>

      {SOURCE_GROUPS.map((group) => (
        <section key={group.title} className="mt-8">
          <h2 className="text-heading font-bold text-textPrimary">{group.title}</h2>
          <p className="mt-1.5 text-small text-textSecondary">{group.body}</p>
          <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-body leading-relaxed text-textSecondary">
            {group.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}

      <section className="mt-8">
        <h2 className="text-heading font-bold text-textPrimary">How sourcing shows up in the product</h2>
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-body leading-relaxed text-textSecondary">
          <li>Every product page names the source of its current rate.</li>
          <li>
            Every rate carries a <Link href="/data-freshness" className="font-semibold text-primary hover:underline">freshness label</Link> — when the data ages, we say so.
          </li>
          <li>Simulations print their inputs and assumptions with the result.</li>
          <li>When a rate is unavailable, we say “unavailable” — we never substitute a guess.</li>
        </ul>
      </section>

      <p className="mt-9 rounded-card border border-border bg-surfaceSubtle p-4 text-small text-textSecondary">
        Found a number that doesn&rsquo;t match its source?{" "}
        <Link href="/contact" className="font-semibold text-primary hover:underline">
          Tell us
        </Link>{" "}
        — corrections are prioritised above everything else.
      </p>
      <p className="mt-4 text-caption text-textTertiary">Last updated: 5 July 2026</p>
    </div>
  );
}
