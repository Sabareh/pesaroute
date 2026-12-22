import type { Metadata } from "next";
import Link from "next/link";
import EvidenceWalkthrough from "../components/EvidenceWalkthrough";
import ColorRibbon from "../components/ColorRibbon";

export const metadata: Metadata = {
  title: "Methodology — how PesaRoute computes its numbers",
  description:
    "How PesaRoute distinguishes published product information, your assumptions, and illustrative examples in educational calculations.",
  alternates: { canonical: "/methodology" }
};

export default function MethodologyPage() {
  return (
    <div className="pr-page-container py-8">
      <h1 className="pr-page-title">Methodology</h1>
      <p className="mt-3 text-body text-textSecondary">
        PesaRoute combines catalog information, assumptions you enter, and illustrative examples. These are different
        kinds of evidence. A calculation does not turn an assumption into a published fact.
      </p>

      <ColorRibbon variant="accent" tone="cool" />
      <EvidenceWalkthrough />
      <div className="max-w-3xl">
      <section className="mt-8">
        <h2 className="text-heading font-bold text-textPrimary">Where the inputs come from</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          Where available, catalog records show sources such as provider documents and regulator publications.
          Check the source, figure date, and missing fields for the individual product; a catalog entry is not proof of
          independent verification. See{" "}
          <Link href="/sources" className="font-semibold text-primary hover:underline">
            Sources
          </Link>{" "}
          for the types of references used.
        </p>
        <p className="mt-3 text-body text-textSecondary">Calculator defaults and custom rates are illustrative assumptions, not current offers. Land exploration includes generated examples, not listings or measured market prices. Do not treat them as valuation evidence.</p>
        <p className="mt-3 text-body text-textSecondary">Source freshness describes the age or review status of a record. Missing information describes gaps in the displayed fields. Neither means you have checked the provider, documents, or suitability yourself.</p>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">How simulations are computed</h2>
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-body leading-relaxed text-textSecondary">
          <li>
            <span className="font-semibold text-textPrimary">Identify the inputs.</span> Use the product record where available, or the illustrative assumptions entered in the calculator. Keep that distinction visible.
          </li>
          <li>
            <span className="font-semibold text-textPrimary">Read the calculation assumptions.</span> Different tools use different models. A savings contribution calculation is not a product-specific return forecast.
          </li>
          <li>
            <span className="font-semibold text-textPrimary">Inspect costs and exclusions.</span> Only treat an estimate as net of a cost when the tool explicitly includes it. Missing tax or fee information is not zero. Land comparisons exclude taxes and ongoing rental costs.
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
          A simulation is a projection from the stated inputs, including illustrative assumptions, not a promise. Rates change, dividends are
          declared after the fact, and past performance does not guarantee anything. Read each tool&rsquo;s assumptions
          and exclusions, and verify the current product terms with an official source before acting.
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
      <p className="mt-4 text-caption text-textTertiary">Last updated: 6 September 2026</p>
      </div>
    </div>
  );
}
