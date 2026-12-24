"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { comparisonSectionsForRows, isMissingComparisonValue, type MarketplaceComparisonField, type MarketplaceComparisonRow } from "./comparisonModel";

export function MobileEvidenceComparison({ rows, fields, onRemove }: {
  rows: MarketplaceComparisonRow[];
  fields: MarketplaceComparisonField[];
  onRemove: (slug: string) => void;
}) {
  return <div className="md:hidden" aria-label="Compare matching product facts">
    <div className="divide-y divide-border border-y border-border">
      {rows.map(({ product }) => <div key={product.slug} className="flex items-center justify-between gap-3 py-3">
        <Link href={`/marketplace/products/${product.slug}`} className="min-w-0 text-small font-semibold text-ink underline decoration-border underline-offset-4">{product.name}</Link>
        <button type="button" onClick={() => onRemove(product.slug)} aria-label={`Remove ${product.name} from comparison`} className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-control border border-border text-ink2"><X className="h-4 w-4" aria-hidden /></button>
      </div>)}
    </div>
    {comparisonSectionsForRows(rows).map((section) => {
      const group = fields.filter((field) => field.section === section.key);
      if (!group.length) return null;
      return <section key={section.key} className="mt-6">
        <h3 className="border-b border-border bg-stageCompareSoft/40 px-3 py-3 text-subhead text-ink">{section.label}</h3>
        {group.map((field) => <div key={field.key} className="border-b border-border py-4" data-comparison-field={field.key}>
          <h4 className="text-small font-semibold text-ink">{field.label}</h4>
          <p className="mt-1 text-caption text-ink3">{field.why}</p>
          <dl className="mt-3 divide-y divide-border">
            {rows.map((row) => {
              const value = field.get(row);
              return <div key={row.product.slug} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 py-2 text-small">
                <dt className="break-words text-ink2">{row.product.name}</dt>
                <dd className={`break-words tabular-nums ${isMissingComparisonValue(value) ? "font-semibold text-warning" : "text-ink"}`}>{value}</dd>
              </div>;
            })}
          </dl>
        </div>)}
      </section>;
    })}
  </div>;
}
