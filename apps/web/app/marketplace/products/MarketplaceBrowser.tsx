"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Search, Star } from "lucide-react";

import { EmptyState, ErrorState, FilterChip, LoadingState } from "../../components/maliprime";
import { getMarketplaceProducts, type MarketplaceProduct } from "../../lib/api";
import { safeInternalPath } from "../../lib/urls";
import { Microeducation, NoAdviceNote } from "../_components";
import { loanFacts } from "../loanPresentation";

const TYPE_FILTERS = [
  { value: "", label: "All" },
  { value: "money_market_fund", label: "Money market" },
  { value: "treasury_bill", label: "Treasury" },
  { value: "sacco_deposit", label: "SACCOs" },
  { value: "reit", label: "Land & REITs" },
  { value: "fixed_deposit", label: "Fixed deposit" },
  { value: "loan", label: "Loans and credit" }
];

const SACCO_TYPES = new Set(["sacco_deposit", "sacco_share_capital"]);

const FRESH: Record<string, { label: string; cls: string; dot: string }> = {
  fresh: { label: "Recently checked", cls: "bg-primary/10 text-primary", dot: "bg-primary" },
  acceptable: { label: "Acceptable", cls: "bg-amber/[0.14] text-amber", dot: "bg-amber" },
  stale: { label: "Data may be stale", cls: "bg-danger/10 text-danger", dot: "bg-danger" },
  unknown: { label: "Review status unknown", cls: "bg-surfaceSubtle text-textTertiary", dot: "bg-textTertiary" }
};

function sourceLabel(c: string): string {
  if (c === "official") return "Official";
  if (c === "provider_reported") return "Provider-reported";
  return c.replace(/_/g, " ");
}

function deriveCard(p: MarketplaceProduct) {
  const isSacco = SACCO_TYPES.has(p.product_type);
  const yieldValue = isSacco ? p.dividend_rate_latest : p.annual_yield;
  const yieldType = isSacco ? "dividend estimate" : p.yield_type.replace(/_/g, " ");
  const fee = isSacco ? "-" : p.management_fee_rate ? `${p.management_fee_rate}%` : "Verify";
  const min = isSacco
    ? p.minimum_shares
      ? `KES ${p.minimum_shares}`
      : "Verify"
    : p.minimum_amount
      ? `KES ${p.minimum_amount}`
      : "Verify";
  const withdrawal = isSacco ? "Notice period" : p.withdrawal_timeline || "Verify";
  return { yieldValue, yieldType, fee, min, withdrawal };
}

export function MarketplaceBrowser() {
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [count, setCount] = useState(0);
  const [landNotice, setLandNotice] = useState<{ headline: string; steps: string[]; url: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [catalogUnavailable, setCatalogUnavailable] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [retryKey, setRetryKey] = useState(0);

  const load = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    const params: Record<string, string> = { sort: "name" };
    if (search) params.search = search;
    if (type) params.product_type = type;
    try {
      const data = await getMarketplaceProducts(params, { signal });
      if (signal.aborted) return;
      setProducts(data.results);
      setCount(data.count);
      setLandNotice(data.land_notice ?? null);
      setCatalogUnavailable(data.ok === false);
    } catch {
      if (!signal.aborted) {
        setProducts([]);
        setCount(0);
        setCatalogUnavailable(true);
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [search, type]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => void load(controller.signal), 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [load, retryKey]);

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length >= 4 ? prev : [...prev, slug]));
  }

  return (
    <div className="flex flex-col gap-6 pb-20">
      <section className="grid gap-6 border-b border-border pb-7 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
        <div>
          <h1 className="max-w-3xl text-3xl font-semibold leading-tight text-textPrimary sm:text-4xl">Find products worth comparing.</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-textSecondary">
            Inspect access, fees, risk, provider evidence, and source dates before a displayed return earns your attention.
          </p>
        </div>
        <Link href="/marketplace/compare" className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-md bg-primary px-4 text-sm font-semibold text-white hover:bg-primaryDark lg:self-end">
          Open comparison workspace <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>

      <div className="max-w-4xl">
        <label htmlFor="product-directory-search" className="text-xs font-semibold text-textSecondary">Search by product, provider, or category</label>
        <div className="mt-2 flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
          <Search className="h-[18px] w-[18px] shrink-0 text-textTertiary" aria-hidden />
          <input id="product-directory-search" value={search} onChange={(e) => setSearch(e.target.value)} maxLength={120} placeholder="Try money market fund, SACCO, T-bill, or a provider name" className="min-w-0 flex-1 bg-transparent py-2 text-base text-textPrimary placeholder:text-textTertiary focus:outline-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* LEFT: filters + grid */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {TYPE_FILTERS.map((t) => (
              <FilterChip key={t.value} active={type === t.value} onClick={() => setType(t.value)}>
                {t.label}
              </FilterChip>
            ))}
            <span className="ml-auto text-[13px] font-medium text-textSecondary">
              {catalogUnavailable ? "Catalog unavailable" : `${count} results`}
            </span>
          </div>

          {loading ? (
            <div className="mt-4">
              <LoadingState label="Loading products..." />
            </div>
          ) : catalogUnavailable ? (
            <div className="mt-4">
              <ErrorState
                message="We could not reach the product catalog. You can still use learning and calculators while it reconnects."
                onRetry={() => setRetryKey((value) => value + 1)}
              />
            </div>
          ) : products.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No products match"
                body="Try a different search or category. Products with missing data are never hidden."
              />
            </div>
          ) : (
            <div className="mt-3.5 grid gap-3.5 md:grid-cols-2">
              {products.map((p) => (
                <ProductCard key={p.slug} product={p} selected={compareSlugs.includes(p.slug)} onToggleCompare={() => toggleCompare(p.slug)} />
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: widgets */}
        <div className="min-w-0 flex flex-col gap-3.5">
          <div className="border-y border-border bg-surfaceSubtle px-5 py-5">
            <h3 className="text-base font-semibold text-textPrimary">Use the directory as evidence</h3>
            <div className="mt-3 divide-y divide-border text-sm leading-6 text-textSecondary">
              <p className="py-2">Shortlist only products that could serve the same job.</p>
              <p className="py-2">Treat missing fees, dates, or access rules as questions to resolve.</p>
              <p className="py-2">Open the source and verify the latest official document before acting.</p>
            </div>
          </div>

          <Microeducation />

          <div className="border-y border-border bg-surface p-5">
            <h3 className="text-base font-semibold text-textPrimary">Comparing land?</h3>
            <p className="mt-2 text-[13.5px] leading-[1.55] text-textSecondary">
              {landNotice?.headline ??
                "Price comparison isn't enough. Run a before-deposit checklist and compare land against MMF, T-bill, SACCO and REIT first."}
            </p>
            <Link href={safeInternalPath(landNotice?.url, "/land")} className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-primary">
              Open Land Decision Safety <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      <NoAdviceNote />

      {/* Fixed compare bar */}
      {compareSlugs.length >= 2 ? (
        <div className="fixed bottom-4 left-4 right-4 z-[60] flex items-center justify-between gap-3 rounded-md bg-bannerBg p-3 shadow-soft sm:bottom-7 sm:left-1/2 sm:right-auto sm:min-w-[360px] sm:-translate-x-1/2">
          <span className="min-w-0 text-[13px] font-semibold text-bannerText">{compareSlugs.length} of 4 selected</span>
          <Link href={`/marketplace/compare?slugs=${compareSlugs.join(",")}`} className="flex min-h-10 shrink-0 items-center gap-1 rounded-[4px] bg-surface px-4 text-[13px] font-semibold text-textPrimary">
            Start comparison <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function ProductCard({
  product: p,
  selected,
  onToggleCompare
}: {
  product: MarketplaceProduct;
  selected?: boolean;
  onToggleCompare?: () => void;
}) {
  const { yieldValue, yieldType, fee, min, withdrawal } = deriveCard(p);
  const f = FRESH[p.freshness_status] ?? FRESH.unknown;

  return (
    <div className="pr-card-hover flex flex-col rounded-md border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-textTertiary">{p.category_name}</p>
          <h3 className="mt-1 break-words text-base font-semibold text-textPrimary">{p.name}</h3>
          <p className="mt-0.5 break-words text-[13px] font-medium text-textSecondary">{p.provider_name ?? "Provider not listed"}</p>
        </div>
        <Link href={`/marketplace/products/${p.slug}`} aria-label="View and save" className="shrink-0 p-0.5 text-textTertiary transition hover:text-primary">
          <Star className="h-5 w-5" aria-hidden />
        </Link>
      </div>

      <dl className="mt-3.5 grid grid-cols-2 gap-x-3.5 gap-y-3 border-t border-border pt-3.5">
        {p.product_type === "loan" && p.loan_terms ? loanFacts(p.loan_terms).slice(0, 5).map((fact) => (
          <Cell key={fact.key} label={fact.label} value={fact.value} />
        )) : <>
        <Cell label="Displayed rate" value={yieldValue ? `${yieldValue}% · ${yieldType}` : "Not published · verify"} />
        <Cell label="Fee" value={fee} />
        <Cell label="Minimum" value={min} />
        <Cell label="Withdrawal" value={withdrawal} />
        <Cell label="Risk · liquidity" value={`${p.risk_level.replace(/_/g, " ")} · ${p.liquidity_level}`} />
        </>}
      </dl>

      <div className="mt-3.5 flex flex-wrap gap-1.5">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${f.cls}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${f.dot}`} aria-hidden />
          {f.label}
        </span>
        <span className="rounded-full border border-border bg-surfaceSubtle px-2.5 py-1 text-[11px] font-semibold text-textSecondary">{sourceLabel(p.source_confidence)}</span>
        {p.mpesa_paybill_available ? <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">M-Pesa</span> : null}
      </div>

      <div className="mt-4 flex gap-2">
        <Link href={`/marketplace/products/${p.slug}`} className="flex min-h-11 flex-1 items-center justify-center rounded-md border border-border py-2 text-center text-[13px] font-semibold text-textPrimary transition hover:border-borderStrong">
          Details
        </Link>
        {onToggleCompare ? (
          <button
            type="button"
            onClick={onToggleCompare}
            aria-pressed={selected}
            className={`min-h-11 shrink-0 rounded-md border px-3.5 py-2 text-[13px] font-semibold transition ${
              selected ? "border-primary bg-primary text-white" : "border-border text-textSecondary hover:border-borderStrong"
            }`}
          >
            {selected ? "✓" : "Compare"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-textTertiary">{label}</p>
      <p className="mt-0.5 break-words text-[13px] font-semibold capitalize text-textPrimary">{value}</p>
    </div>
  );
}
