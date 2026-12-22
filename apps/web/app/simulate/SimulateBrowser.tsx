"use client";

import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  SlidersHorizontal,
  X
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { getMarketplaceCompare, type MarketplaceProduct } from "../lib/api";
import { RISK_FILTERS, confidenceLabel, formatKes, freshnessLabel } from "../lib/labels";
import type { InvestmentProduct } from "../lib/types";
import { ComparisonAmountControl } from "../marketplace/ComparisonAmountControl";
import { MobileEvidenceComparison } from "../marketplace/MobileEvidenceComparison";
import {
  COMPARISON_SECTIONS,
  comparisonFieldDiffers,
  comparisonFieldsForRows,
  isMissingComparisonValue,
  missingComparisonEvidence,
  type MarketplaceComparisonRow
} from "../marketplace/comparisonModel";

const PAGE_SIZE = 14;

type EvidenceFilter = "all" | "current" | "verify";
type SortKey = "provider" | "category" | "minimum" | "freshness";

const RISK_OPTIONS = RISK_FILTERS.map((option) =>
  typeof option === "string" ? { key: option, label: option.replace(/_/g, " ") } : option
);

function humanize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function minimumNumber(product: InvestmentProduct) {
  const parsed = Number(product.minimum_amount ?? Number.POSITIVE_INFINITY);
  return Number.isFinite(parsed) ? parsed : Number.POSITIVE_INFINITY;
}

function isGeneric(product: InvestmentProduct) {
  return product.name.toLowerCase().startsWith("generic") || (product.provider?.name ?? "").toLowerCase().includes("generic educational");
}

function evidenceLabel(product: InvestmentProduct) {
  if (!product.current_rate) return "Needs a published rate";
  if (product.freshness_status === "stale" || product.freshness_status === "unknown") return "Needs verification";
  return freshnessLabel(product.freshness_status);
}

function sourceLabel(product: InvestmentProduct) {
  if (!product.current_rate) return "No current reference";
  return `${confidenceLabel(product.source_confidence)} | ${product.current_rate.snapshot_date}`;
}

function evidenceTone(product: InvestmentProduct) {
  if (!product.current_rate || ["stale", "unknown"].includes(product.freshness_status)) return "text-warning";
  return "text-stageSimulate";
}

function riskTone(risk: string) {
  if (["high", "very_high"].includes(risk)) return "text-danger";
  if (["moderate", "medium"].includes(risk)) return "text-warning";
  if (risk === "low") return "text-stageSimulate";
  return "text-ink2";
}

function fallbackComparisonRow(product: InvestmentProduct): MarketplaceComparisonRow {
  const currentRate = product.current_rate
    ? {
        rate_value: product.current_rate.rate_value,
        rate_type: product.current_rate.rate_type,
        snapshot_date: product.current_rate.snapshot_date,
        confidence: product.current_rate.confidence,
        source_url: product.current_rate.source_reference?.url ?? ""
      }
    : null;

  const comparisonProduct: MarketplaceProduct = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    provider_name: product.provider?.name ?? null,
    category_name: product.category?.name ?? null,
    product_type: product.product_type,
    currency: product.currency,
    annual_yield: product.current_rate?.rate_value ?? null,
    yield_type: "unknown",
    yield_snapshot_date: product.current_rate?.snapshot_date ?? null,
    yield_source_url: product.current_rate?.source_reference?.url ?? "",
    yield_source_confidence: product.current_rate?.confidence ?? product.source_confidence,
    yield_freshness: product.freshness_status,
    management_fee_rate: null,
    withdrawal_timeline: "",
    minimum_amount: product.minimum_amount,
    minimum_topup: null,
    mpesa_paybill_available: false,
    mpesa_paybill_number: "",
    withholding_tax_rate: "",
    dividend_rate_latest: null,
    interest_on_deposits_latest: null,
    loan_multiplier: null,
    minimum_shares: null,
    membership_eligibility: "",
    sasra_status: "",
    audited_report_url: "",
    risk_level: product.risk_level,
    liquidity_level: product.liquidity_level,
    freshness_status: product.freshness_status,
    source_confidence: product.source_confidence,
    regulator_category: product.regulator_category,
    current_rate: currentRate,
    sacco_due_diligence_score: null
  };

  return {
    product: comparisonProduct,
    questions_to_ask: product.questions_to_ask,
    net_after_tax_estimate: null
  };
}

export function ResearchBrowser({
  products,
  compareIds,
  onToggleCompare,
  onOpenCompare
}: {
  products: InvestmentProduct[];
  compareIds: number[];
  onToggleCompare: (id: number) => void;
  onOpenCompare: () => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [risk, setRisk] = useState("all");
  const [liquidity, setLiquidity] = useState("all");
  const [evidence, setEvidence] = useState<EvidenceFilter>("all");
  const [sort, setSort] = useState<SortKey>("provider");
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category?.name ?? humanize(product.product_type)))].sort((a, b) => a.localeCompare(b)),
    [products]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = products.filter((product) => {
      const productCategory = product.category?.name ?? humanize(product.product_type);
      if (category !== "all" && productCategory !== category) return false;
      if (risk !== "all" && product.risk_level !== risk) return false;
      if (liquidity !== "all" && product.liquidity_level !== liquidity) return false;
      if (evidence === "current" && (!product.current_rate || product.freshness_status === "stale")) return false;
      if (evidence === "verify" && product.current_rate && !["stale", "unknown"].includes(product.freshness_status)) return false;
      if (query) {
        const haystack = `${product.name} ${product.provider?.name ?? ""} ${productCategory} ${product.regulator}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return matches.sort((a, b) => {
      const genericOrder = Number(isGeneric(a)) - Number(isGeneric(b));
      if (genericOrder) return genericOrder;
      if (sort === "minimum") return minimumNumber(a) - minimumNumber(b);
      if (sort === "category") return (a.category?.name ?? a.product_type).localeCompare(b.category?.name ?? b.product_type);
      if (sort === "freshness") {
        const order = { fresh: 0, acceptable: 1, stale: 2, unknown: 3 };
        return order[a.freshness_status] - order[b.freshness_status];
      }
      return (a.provider?.name ?? a.name).localeCompare(b.provider?.name ?? b.name);
    });
  }, [products, search, category, risk, liquidity, evidence, sort]);

  useEffect(() => setPage(1), [search, category, risk, liquidity, evidence, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const currentEvidenceCount = products.filter((product) => product.current_rate && product.freshness_status !== "stale").length;
  const needsVerificationCount = products.length - currentEvidenceCount;
  const filtersActive = Boolean(search || category !== "all" || risk !== "all" || liquidity !== "all" || evidence !== "all");

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setRisk("all");
    setLiquidity("all");
    setEvidence("all");
    setSort("provider");
  }

  return (
    <section aria-labelledby="research-panel-title">
      <div className="border-b border-border pb-6">
        <h2 id="research-panel-title" className="text-heading text-ink">Research the evidence, not the pitch.</h2>
        <p className="mt-2 max-w-3xl text-body text-ink2">
          Start with a product category, then inspect access, risk, minimums, rate references, and review status before opening a provider simulation.
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-3 border-b border-border sm:gap-0">
        <div className="border-b border-border py-5 sm:border-b-0 sm:border-r sm:px-5 sm:first:pl-0">
          <dt className="text-caption text-ink3">Published products</dt>
          <dd className="mt-1 text-subhead font-semibold tabular-nums text-stageResearch">{products.length}</dd>
        </div>
        <div className="border-b border-border py-5 sm:border-b-0 sm:border-r sm:px-5">
          <dt className="text-caption text-ink3">Current evidence</dt>
          <dd className="mt-1 text-subhead font-semibold tabular-nums text-stageSimulate">{currentEvidenceCount}</dd>
        </div>
        <div className="py-5 sm:pl-5">
          <dt className="text-caption text-ink3">Needs verification</dt>
          <dd className="mt-1 text-subhead font-semibold tabular-nums text-warning">{needsVerificationCount}</dd>
        </div>
      </dl>

      <div className="border-b border-border bg-stageResearchSoft/55 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <label className="relative md:col-span-2 xl:col-span-2">
            <span className="sr-only">Search products, providers, categories, or regulators</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink3" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products, providers, or categories"
              className="min-h-11 w-full rounded-control border border-border bg-surface pl-10 pr-3 text-small text-ink outline-none transition-colors placeholder:text-ink3 focus:border-stageResearch"
            />
          </label>
          <FilterSelect label="Category" value={category} onChange={setCategory} options={categories.map((value) => ({ value, label: value }))} />
          <FilterSelect label="Risk" value={risk} onChange={setRisk} options={RISK_OPTIONS.map((option) => ({ value: option.key, label: option.label }))} />
          <FilterSelect label="Access" value={liquidity} onChange={setLiquidity} options={["high", "medium", "low", "unknown"].map((value) => ({ value, label: humanize(value) }))} />
          <FilterSelect
            label="Evidence"
            value={evidence}
            onChange={(value) => setEvidence(value as EvidenceFilter)}
            options={[{ value: "current", label: "Current evidence" }, { value: "verify", label: "Needs verification" }]}
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-h-11 items-center gap-2 text-small text-ink2">
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            <span>Sort by</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="min-h-10 rounded-control border border-border bg-surface px-2.5 font-medium text-ink outline-none focus:border-stageResearch"
            >
              <option value="provider">Provider</option>
              <option value="category">Category</option>
              <option value="minimum">Lowest minimum</option>
              <option value="freshness">Evidence status</option>
            </select>
          </label>
          <div className="flex items-center gap-3">
            <span className="text-small tabular-nums text-ink2" aria-live="polite">{filtered.length} result{filtered.length === 1 ? "" : "s"}</span>
            {filtersActive ? (
              <button type="button" onClick={resetFilters} className="min-h-11 text-small font-semibold text-primaryText underline decoration-borderStrong underline-offset-4">
                Reset filters
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {visible.length ? (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[980px] border-collapse text-left text-small">
              <thead>
                <tr className="border-b border-border text-caption text-ink3">
                  <th className="px-4 py-3 font-medium">Product and provider</th>
                  <th className="px-4 py-3 font-medium">Access and risk</th>
                  <th className="px-4 py-3 font-medium">Minimum</th>
                  <th className="px-4 py-3 font-medium">Published rate reference</th>
                  <th className="px-4 py-3 font-medium">Evidence</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visible.map((product) => (
                  <ProductTableRow
                    key={product.id}
                    product={product}
                    selected={compareIds.includes(product.id)}
                    disabled={!compareIds.includes(product.id) && compareIds.length >= 4}
                    onToggleCompare={() => onToggleCompare(product.id)}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {visible.map((product) => (
              <ProductMobileRow
                key={product.id}
                product={product}
                selected={compareIds.includes(product.id)}
                disabled={!compareIds.includes(product.id) && compareIds.length >= 4}
                onToggleCompare={() => onToggleCompare(product.id)}
              />
            ))}
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-small text-ink2">
              Showing <span className="font-semibold tabular-nums text-ink">{(safePage - 1) * PAGE_SIZE + 1}-{Math.min(safePage * PAGE_SIZE, filtered.length)}</span> of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={safePage === 1}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-ink transition-colors hover:border-borderStrong disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous results page"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </button>
              <span className="min-w-24 text-center text-small tabular-nums text-ink2">Page {safePage} of {totalPages}</span>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={safePage === totalPages}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-ink transition-colors hover:border-borderStrong disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next results page"
              >
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="border-b border-border py-14 text-center">
          <h3 className="text-subhead text-ink">No evidence matches these filters.</h3>
          <p className="mx-auto mt-2 max-w-lg text-small text-ink2">Reset the filters or search a broader product category. Missing data remains visible when its evidence filter is selected.</p>
          <button type="button" onClick={resetFilters} className="mt-5 min-h-11 rounded-full bg-primary px-5 text-small font-semibold text-white hover:bg-primaryStrong">
            Reset filters
          </button>
        </div>
      )}

      {compareIds.length >= 2 ? (
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-5">
          <p className="text-small text-ink2">Your comparison has enough routes to inspect.</p>
          <button type="button" onClick={onOpenCompare} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-small font-semibold text-white hover:bg-primaryStrong">
            Open comparison <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ) : null}
    </section>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full rounded-control border border-border bg-surface px-3 text-small font-medium text-ink outline-none focus:border-stageResearch"
      >
        <option value="all">All {label.toLowerCase()}</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function ProductTableRow({
  product,
  selected,
  disabled,
  onToggleCompare
}: {
  product: InvestmentProduct;
  selected: boolean;
  disabled: boolean;
  onToggleCompare: () => void;
}) {
  return (
    <tr className="align-top transition-colors hover:bg-surfaceSubtle">
      <td className="px-4 py-4">
        <Link href={`/marketplace/products/${product.slug}`} className="font-semibold text-ink underline decoration-borderStrong underline-offset-4 hover:text-primaryText">
          {product.name}
        </Link>
        <p className="mt-1 text-caption text-ink3">{product.provider?.name ?? "Provider not listed"} | {product.category?.name ?? humanize(product.product_type)}</p>
      </td>
      <td className="px-4 py-4 capitalize text-ink2">{humanize(product.liquidity_level)} access<br /><span className={`text-caption ${riskTone(product.risk_level)}`}>{humanize(product.risk_level)} risk</span></td>
      <td className="px-4 py-4 tabular-nums text-ink2">{product.minimum_amount ? formatKes(product.currency, product.minimum_amount) : "Varies"}</td>
      <td className="px-4 py-4 tabular-nums text-ink">
        {product.current_rate ? `${product.current_rate.rate_value}%` : "Unavailable"}
        <span className="mt-1 block text-caption text-ink3">{product.current_rate?.rate_type ? humanize(product.current_rate.rate_type) : "Use an educational assumption"}</span>
      </td>
      <td className="px-4 py-4 text-ink2"><span className={`font-semibold ${evidenceTone(product)}`}>{evidenceLabel(product)}</span><span className="mt-1 block text-caption text-ink3">{sourceLabel(product)}</span></td>
      <td className="px-4 py-4">
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onToggleCompare}
            disabled={disabled}
            aria-pressed={selected}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 font-semibold transition-colors ${selected ? "border-stageCompare/30 bg-stageCompareSoft text-stageCompare" : "border-border bg-surface text-ink2 hover:border-stageCompare/40 hover:text-stageCompare"} disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {selected ? <Check className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
            {selected ? "Selected" : "Compare"}
          </button>
          <Link href={`/simulate/${product.slug}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 font-semibold text-white transition-colors hover:bg-primaryStrong">
            Simulate <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </td>
    </tr>
  );
}

function ProductMobileRow({
  product,
  selected,
  disabled,
  onToggleCompare
}: {
  product: InvestmentProduct;
  selected: boolean;
  disabled: boolean;
  onToggleCompare: () => void;
}) {
  return (
    <article className="py-5">
      <p className="text-caption text-ink3">{product.category?.name ?? humanize(product.product_type)}</p>
      <h3 className="mt-1 text-subhead text-ink">{product.name}</h3>
      <p className="mt-1 text-small text-ink2">{product.provider?.name ?? "Provider not listed"}</p>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-small">
        <div><dt className="text-caption text-ink3">Access</dt><dd className="mt-1 capitalize text-ink">{humanize(product.liquidity_level)}</dd></div>
        <div><dt className="text-caption text-ink3">Risk</dt><dd className={`mt-1 capitalize ${riskTone(product.risk_level)}`}>{humanize(product.risk_level)}</dd></div>
        <div><dt className="text-caption text-ink3">Minimum</dt><dd className="mt-1 tabular-nums text-ink">{product.minimum_amount ? formatKes(product.currency, product.minimum_amount) : "Varies"}</dd></div>
        <div><dt className="text-caption text-ink3">Rate reference</dt><dd className="mt-1 tabular-nums text-ink">{product.current_rate ? `${product.current_rate.rate_value}%` : "Unavailable"}</dd></div>
      </dl>
      <p className="mt-4 text-small text-ink2"><span className={`font-semibold ${evidenceTone(product)}`}>{evidenceLabel(product)}</span><span className="block text-caption text-ink3">{sourceLabel(product)}</span></p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onToggleCompare}
          disabled={disabled}
          aria-pressed={selected}
          className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-3 text-small font-semibold ${selected ? "border-stageCompare/30 bg-stageCompareSoft text-stageCompare" : "border-border bg-surface text-ink2"} disabled:opacity-40`}
        >
          {selected ? <Check className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
          {selected ? "Selected" : "Compare"}
        </button>
        <Link href={`/simulate/${product.slug}`} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-small font-semibold text-white">
          Simulate <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </article>
  );
}

export function CompareWorkspace({
  products,
  compareIds,
  onRemove,
  onClear,
  onResearch,
  onReview
}: {
  products: InvestmentProduct[];
  compareIds: number[];
  onRemove: (id: number) => void;
  onClear: () => void;
  onResearch: () => void;
  onReview: () => void;
}) {
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [amountInput, setAmountInput] = useState("100000");
  const [amountApplied, setAmountApplied] = useState("100000");
  const [amountError, setAmountError] = useState("");
  const [detailRows, setDetailRows] = useState<MarketplaceComparisonRow[]>([]);
  const [detailsState, setDetailsState] = useState<"idle" | "loading" | "loaded">("idle");
  const selected = useMemo(() => products.filter((product) => compareIds.includes(product.id)), [compareIds, products]);

  useEffect(() => {
    if (selected.length < 2) {
      setDetailRows([]);
      setDetailsState("idle");
      return;
    }

    let cancelled = false;
    setDetailsState("loading");
    void getMarketplaceCompare(selected.map((product) => product.slug), amountApplied)
      .then((response) => {
        if (cancelled) return;
        const rows = ((response.rows as MarketplaceComparisonRow[]) ?? []).sort(
          (a, b) => selected.findIndex((product) => product.slug === a.product.slug) - selected.findIndex((product) => product.slug === b.product.slug)
        );
        setDetailRows(rows);
      })
      .finally(() => {
        if (!cancelled) setDetailsState("loaded");
      });

    return () => {
      cancelled = true;
    };
  }, [amountApplied, selected]);

  const selectedBySlug = useMemo(() => new Map(selected.map((product) => [product.slug, product])), [selected]);
  const comparisonRows = useMemo(() => {
    const detailsBySlug = new Map(detailRows.map((row) => [row.product.slug, row]));
    return selected.map((product) => detailsBySlug.get(product.slug) ?? fallbackComparisonRow(product));
  }, [detailRows, selected]);
  const applicableFields = comparisonFieldsForRows(comparisonRows);
  const visibleFields = differencesOnly
    ? applicableFields.filter((field) => comparisonFieldDiffers(field, comparisonRows))
    : applicableFields;
  const visibleSections = COMPARISON_SECTIONS.map((section) => ({
    ...section,
    fields: visibleFields.filter((field) => field.section === section.key)
  })).filter((section) => section.fields.length > 0);
  const publishedRateCount = comparisonRows.filter((row) => row.product.current_rate || row.product.annual_yield).length;
  const verificationCount = comparisonRows.filter((row) => missingComparisonEvidence(row).length || ["stale", "unknown"].includes(row.product.freshness_status)).length;

  function applyAmount() {
    const amount = Number(amountInput);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000_000) {
      setAmountError("Enter an amount between KES 1 and KES 1,000,000,000.");
      return;
    }
    setAmountError("");
    setAmountApplied(String(Math.round(amount * 100) / 100));
  }

  if (selected.length < 2) {
    return (
      <section aria-labelledby="compare-panel-title">
        <h2 id="compare-panel-title" className="text-heading text-ink">Compare the routes that reached your shortlist.</h2>
        <div className="mt-6 border-y border-stageCompare/20 bg-stageCompareSoft/35 py-12 text-center">
          <h3 className="text-subhead text-ink">Choose at least two products.</h3>
          <p className="mx-auto mt-2 max-w-lg text-small text-ink2">Research products by category and add the routes whose evidence you need to inspect side by side.</p>
          <button type="button" onClick={onResearch} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-small font-semibold text-white hover:bg-primaryStrong">
            Open Research <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="compare-panel-title">
      <div className="flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="compare-panel-title" className="text-heading text-ink">Compare evidence without declaring a winner.</h2>
          <p className="mt-2 max-w-3xl text-body text-ink2">Focus on the differences that affect your plan: access, risk, minimums, rate evidence, and what still needs verification.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-stageCompare/20 bg-stageCompareSoft/40 p-1" role="group" aria-label="Comparison rows">
            <button type="button" onClick={() => setDifferencesOnly(false)} aria-pressed={!differencesOnly} className={`min-h-10 rounded-full px-3.5 text-caption font-semibold ${!differencesOnly ? "bg-stageCompare text-white" : "text-ink2"}`}>All evidence</button>
            <button type="button" onClick={() => setDifferencesOnly(true)} aria-pressed={differencesOnly} className={`min-h-10 rounded-full px-3.5 text-caption font-semibold ${differencesOnly ? "bg-stageCompare text-white" : "text-ink2"}`}>Differences only</button>
          </div>
          <button type="button" onClick={onClear} className="min-h-11 px-3 text-small font-semibold text-ink2 underline decoration-borderStrong underline-offset-4">Clear all</button>
        </div>
      </div>

      <dl className="grid border-b border-border sm:grid-cols-3">
        <div className="border-b border-border py-4 sm:border-b-0 sm:border-r sm:px-4 sm:first:pl-0">
          <dt className="text-caption text-ink3">Products</dt>
          <dd className="mt-1 text-subhead font-semibold tabular-nums text-stageCompare">{comparisonRows.length}</dd>
        </div>
        <div className="border-b border-border py-4 sm:border-b-0 sm:border-r sm:px-4">
          <dt className="text-caption text-ink3">Published figures</dt>
          <dd className="mt-1 text-subhead font-semibold tabular-nums text-stageResearch">{publishedRateCount}</dd>
        </div>
        <div className="py-4 sm:pl-4">
          <dt className="text-caption text-ink3">Needs rechecking</dt>
          <dd className={`mt-1 text-subhead font-semibold tabular-nums ${verificationCount ? "text-warning" : "text-stageSimulate"}`}>{verificationCount}</dd>
        </div>
      </dl>

      <div className="border-b border-border py-6">
        <ComparisonAmountControl
          value={amountInput}
          appliedValue={amountApplied}
          error={amountError}
          onChange={setAmountInput}
          onApply={applyAmount}
        />
        {detailsState === "loading" ? <p className="mt-3 text-caption text-ink3" role="status">Refreshing tax, fee, and access details...</p> : null}
      </div>

      {differencesOnly && visibleFields.length === 0 ? (
        <p className="border-b border-border py-8 text-center text-small text-ink2">The visible evidence is the same across this set. Switch to all evidence to inspect every field.</p>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[900px] border-collapse text-left text-small">
              <thead>
                <tr className="border-b border-stageCompare/20 bg-stageCompareSoft/35 align-top">
                  <th className="w-48 px-4 py-4 text-caption font-medium text-ink3">Evidence field</th>
                  {comparisonRows.map((row) => {
                    const selectedProduct = selectedBySlug.get(row.product.slug);
                    return (
                    <th key={row.product.slug} className="min-w-48 px-4 py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div><span className="block font-semibold text-ink">{row.product.name}</span><span className="mt-1 block text-caption font-normal text-ink3">{row.product.provider_name ?? "Provider not listed"}</span></div>
                        <button type="button" onClick={() => selectedProduct && onRemove(selectedProduct.id)} className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-full text-ink3 hover:bg-surfaceSubtle hover:text-ink" aria-label={`Remove ${row.product.name} from comparison`}>
                          <X className="h-4 w-4" aria-hidden />
                        </button>
                      </div>
                    </th>
                  );})}
                </tr>
              </thead>
              {visibleSections.map((section) => (
                <tbody key={section.key}>
                  <tr className="border-b border-stageCompare/20 bg-stageCompareSoft/35">
                    <th colSpan={comparisonRows.length + 1} className="px-4 py-3 text-left">
                      <span className="text-caption font-semibold uppercase text-stageCompare">{section.label}</span>
                      <span className="ml-3 text-caption font-normal normal-case text-ink3">{section.description}</span>
                    </th>
                  </tr>
                  {section.fields.map((field) => (
                    <tr key={field.key} className="border-b border-border align-top even:bg-stageCompareSoft/15">
                      <th className="px-4 py-4 font-medium text-ink2">
                        <span className="block text-ink">{field.label}</span>
                        <span className="mt-1 block text-caption font-normal leading-5 text-ink3">{field.why}</span>
                      </th>
                      {comparisonRows.map((row) => {
                        const value = field.get(row);
                        return <td key={row.product.slug} className={`px-4 py-4 leading-6 ${isMissingComparisonValue(value) ? "font-semibold text-warning" : "text-ink"}`}>{value}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              ))}
              <tbody>
                <tr className="align-top">
                  <th className="px-4 py-5 font-medium text-ink2">Next action</th>
                  {comparisonRows.map((row) => (
                    <td key={row.product.slug} className="px-4 py-5">
                      <Link href={`/simulate/${row.product.slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 font-semibold text-white hover:bg-primaryStrong">
                        Simulate route <ArrowRight className="h-4 w-4" aria-hidden />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <MobileEvidenceComparison rows={comparisonRows} fields={visibleFields} onRemove={(slug) => { const product = selectedBySlug.get(slug); if (product) onRemove(product.id); }} />
        </>
      )}

      <div className="mt-6 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-small text-ink2">This comparison shows evidence differences. It does not rank providers or decide which route fits you.</p>
        <button type="button" onClick={onReview} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-small font-semibold text-white hover:bg-primaryStrong">
          Review this decision <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </section>
  );
}

export function CompareTray({
  products,
  compareIds,
  onClear,
  onOpenCompare
}: {
  products: InvestmentProduct[];
  compareIds: number[];
  onClear: () => void;
  onOpenCompare: () => void;
}) {
  const selected = products.filter((product) => compareIds.includes(product.id));
  if (!selected.length) return null;
  return (
    <div className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-3xl items-center gap-3 rounded-lg border border-stageCompare/40 bg-navy px-4 py-3 text-white shadow-soft sm:px-5" aria-live="polite">
      <div className="min-w-0 flex-1">
        <p className="text-small font-semibold">{selected.length} route{selected.length === 1 ? "" : "s"} selected</p>
        <p className="mt-0.5 hidden truncate text-caption text-white/70 sm:block">{selected.map((product) => product.name).join(" | ")}</p>
      </div>
      <button type="button" onClick={onClear} className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white" aria-label="Clear selected comparison products">
        <X className="h-4 w-4" aria-hidden />
      </button>
      <button type="button" onClick={onOpenCompare} disabled={selected.length < 2} className="min-h-11 flex-none rounded-full bg-white px-4 text-small font-semibold text-navy disabled:cursor-not-allowed disabled:opacity-50">
        {selected.length < 2 ? "Choose one more" : "Compare routes"}
      </button>
    </div>
  );
}
