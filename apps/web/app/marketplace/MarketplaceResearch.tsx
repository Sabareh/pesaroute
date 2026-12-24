"use client";

import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileWarning,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { getMarketplaceProducts, type MarketplaceListResponse, type MarketplaceProduct } from "../lib/api";
import { loanFacts, loanMoney, loanRate } from "./loanPresentation";
import {
  MARKETPLACE_CATEGORIES,
  marketplaceCategoryCount,
  marketplaceCategoryForType,
  type MarketplaceCategory
} from "./marketplaceConfig";

const PAGE_SIZE = 15;

type EvidenceFilter = "all" | "fresh" | "acceptable" | "stale" | "unknown";

function humanize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatMoney(value: string | null, currency = "KES") {
  if (!value) return "Not published";
  const number = Number(value);
  if (!Number.isFinite(number)) return `${currency} ${value}`;
  return new Intl.NumberFormat("en-KE", { style: "currency", currency, maximumFractionDigits: 0 }).format(number);
}

function formatRate(value: string | null) {
  if (!value) return "No current rate published";
  const number = Number(value);
  if (!Number.isFinite(number)) return `${value}%`;
  return `${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 2 }).format(number)}%`;
}

function rateValue(product: MarketplaceProduct) {
  return product.current_rate?.rate_value ?? product.annual_yield;
}

function rateDate(product: MarketplaceProduct) {
  if (product.product_type === "loan") return product.loan_terms?.checked_on;
  return product.current_rate?.snapshot_date ?? product.yield_snapshot_date;
}

function sourceConfidence(product: MarketplaceProduct) {
  return product.current_rate?.confidence ?? product.yield_source_confidence ?? product.source_confidence;
}

function evidenceLabel(product: MarketplaceProduct) {
  if (!rateDate(product)) return "Date not published";
  if (product.freshness_status === "fresh") return "Recently checked";
  if (product.freshness_status === "acceptable") return "Check before deciding";
  if (product.freshness_status === "stale") return "Source may be stale";
  return "Review status unknown";
}

function productCategoryLabel(product: MarketplaceProduct) {
  return product.category_name ?? marketplaceCategoryForType(product.product_type)?.title ?? humanize(product.product_type);
}

export function MarketplaceResearch({
  initialData,
  category,
  selectedSlugs,
  onToggleCompare,
  onOpenCompare
}: {
  initialData: MarketplaceListResponse;
  category?: MarketplaceCategory;
  selectedSlugs: string[];
  onToggleCompare: (product: MarketplaceProduct) => void;
  onOpenCompare: () => void;
}) {
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState("");
  const [categorySlug, setCategorySlug] = useState(category?.slug ?? "all");
  const [risk, setRisk] = useState("all");
  const [liquidity, setLiquidity] = useState("all");
  const [currency, setCurrency] = useState("all");
  const [evidence, setEvidence] = useState<EvidenceFilter>("all");
  const [sort, setSort] = useState("freshness");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const firstRequest = useRef(true);

  const fixedCategory = category;
  const selectedCategory = fixedCategory ?? MARKETPLACE_CATEGORIES.find((item) => item.slug === categorySlug);
  const loansOnly = selectedCategory?.slug === "loans-credit";
  const counts = data.facets?.product_types ?? initialData.facets?.product_types ?? {};
  const publishedCategories = MARKETPLACE_CATEGORIES.filter((item) => item.evidenceOnly || marketplaceCategoryCount(item, counts) > 0);
  const visibleCategories = showAllCategories ? publishedCategories : publishedCategories.slice(0, 9);

  useEffect(() => {
    if (firstRequest.current) {
      firstRequest.current = false;
      return;
    }

    if (selectedCategory?.evidenceOnly) {
      setData((current) => ({ ...current, count: 0, next: null, previous: null, results: [], ok: true }));
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const params: Record<string, string> = {
        page: String(page),
        page_size: String(PAGE_SIZE),
        sort: loansOnly && sort === "yield" ? "freshness" : sort
      };
      if (search.trim()) params.search = search.trim();
      if (selectedCategory?.productTypes.length) params.product_types = selectedCategory.productTypes.join(",");
      if (!loansOnly && risk !== "all") params.risk_level = risk;
      if (!loansOnly && liquidity !== "all") params.liquidity_level = liquidity;
      if (currency !== "all") params.currency = currency;
      if (evidence !== "all") params.freshness_status = evidence;

      setLoading(true);
      void getMarketplaceProducts(params, { signal: controller.signal })
        .then((response) => {
          if (!controller.signal.aborted) setData(response);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, search ? 250 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [currency, evidence, liquidity, loansOnly, page, risk, search, selectedCategory, sort]);

  useEffect(() => setPage(1), [categorySlug, currency, evidence, liquidity, risk, search, sort]);

  const totalPages = Math.max(1, Math.ceil(data.count / PAGE_SIZE));
  const filtersActive = Boolean(search || risk !== "all" || liquidity !== "all" || currency !== "all" || evidence !== "all" || (!fixedCategory && categorySlug !== "all"));

  function resetFilters() {
    setSearch("");
    if (!fixedCategory) setCategorySlug("all");
    setRisk("all");
    setLiquidity("all");
    setCurrency("all");
    setEvidence("all");
    setSort("freshness");
    setPage(1);
  }

  function chooseCategory(slug: string) {
    setCategorySlug(slug);
    setPage(1);
    window.requestAnimationFrame(() => document.getElementById("product-catalog")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <div>
      {!fixedCategory ? (
        <section aria-labelledby="category-directory-title" className="border-b border-border pb-9">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="category-directory-title" className="text-heading text-ink">Choose the evidence model first.</h2>
              <p className="mt-2 max-w-3xl text-body text-ink2">
                A rate, dividend, unit price, land quote, and loan instalment are not comparable facts. Open the category that matches the decision you are researching.
              </p>
            </div>
            <p className="text-small tabular-nums text-ink2">{Object.values(counts).reduce((total, count) => total + count, 0)} published products</p>
          </div>

          <div className="mt-6 border-y border-border">
            {visibleCategories.map((item) => {
              const count = marketplaceCategoryCount(item, counts);
              return (
                <div key={item.slug} className="grid gap-3 border-b border-border py-5 last:border-b-0 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_auto] md:items-center">
                  <div>
                    <Link href={`/marketplace/categories/${item.slug}`} className="inline-flex min-h-11 items-center text-subhead font-semibold text-ink hover:text-primary">
                      {item.title}
                    </Link>
                    <p className="mt-1 max-w-xl text-small text-ink2">{item.description}</p>
                  </div>
                  <div className="text-small text-ink2">
                    <span className="font-semibold text-ink">Inspect:</span> {item.evidence.slice(0, 2).map((field) => field.label).join(", ")}
                    <p className="mt-1 tabular-nums text-ink3">{item.evidenceOnly ? "Evidence framework available" : `${count} published ${count === 1 ? "product" : "products"}`}</p>
                  </div>
                  {item.handoff ? (
                    <Link href={item.handoff.href} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border px-4 text-small font-semibold text-ink hover:border-borderStrong">
                      Open checks <ExternalLink className="h-4 w-4" aria-hidden />
                    </Link>
                  ) : item.evidenceOnly ? (
                    <Link href={`/marketplace/categories/${item.slug}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border px-4 text-small font-semibold text-ink hover:border-borderStrong">
                      View framework <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  ) : (
                    <button type="button" onClick={() => chooseCategory(item.slug)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border px-4 text-small font-semibold text-ink hover:border-borderStrong">
                      Browse here <ArrowRight className="h-4 w-4" aria-hidden />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {publishedCategories.length > 9 ? (
            <button type="button" onClick={() => setShowAllCategories((current) => !current)} className="mt-4 min-h-11 text-small font-semibold text-primary underline decoration-borderStrong underline-offset-4">
              {showAllCategories ? "Show fewer categories" : `Show all ${publishedCategories.length} categories`}
            </button>
          ) : null}
        </section>
      ) : null}

      <section id="product-catalog" aria-labelledby="product-catalog-title" className={`${fixedCategory ? "" : "pt-9"} scroll-mt-28`}>
        <div className="border-b border-border pb-6">
          <h2 id="product-catalog-title" className="text-heading text-ink">
            {fixedCategory ? `${fixedCategory.title} catalog` : selectedCategory ? `${selectedCategory.title} catalog` : "Research published products"}
          </h2>
          <p className="mt-2 max-w-3xl text-body text-ink2">
            Published figures stay beside their basis, date, access terms, and missing evidence. Sorting changes the view; it never declares a preferred product.
          </p>
        </div>

        {selectedCategory?.evidenceOnly ? (
          <div className="border-b border-border py-12">
            <FileWarning className="h-6 w-6 text-warning" aria-hidden />
            <h3 className="mt-4 text-subhead font-semibold text-ink">No lender catalog is published yet.</h3>
            <p className="mt-2 max-w-2xl text-small leading-6 text-ink2">
              PesaRoute will not invent loan offers or compare monthly payments without APR, fees, total repayment, security, penalties, and a verifiable lender source. The category page gives you the evidence framework now.
            </p>
            <Link href={`/marketplace/categories/${selectedCategory.slug}`} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-control border border-border px-4 text-small font-semibold text-ink hover:border-borderStrong">
              Open the loan comparison framework <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-border bg-surfaceSubtle p-4 sm:p-5">
              <div className={`grid gap-3 md:grid-cols-2 ${loansOnly ? "xl:grid-cols-5" : "xl:grid-cols-7"}`}>
                <label className="relative md:col-span-2 xl:col-span-2">
                  <span className="sr-only">Search products or providers</span>
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink3" aria-hidden />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search products or providers"
                    className="min-h-11 w-full rounded-control border border-border bg-surface pl-10 pr-3 text-small text-ink outline-none placeholder:text-ink3 focus:border-primary"
                  />
                </label>
                {!fixedCategory ? (
                  <FilterSelect label="Category" value={categorySlug} onChange={setCategorySlug} options={publishedCategories.filter((item) => !item.evidenceOnly).map((item) => ({ value: item.slug, label: item.title }))} />
                ) : null}
                {!loansOnly ? <>
                  <FilterSelect label="Risk" value={risk} onChange={setRisk} options={["low", "medium", "high", "very_high", "unknown"].map((value) => ({ value, label: humanize(value) }))} />
                  <FilterSelect label="Access" value={liquidity} onChange={setLiquidity} options={["high", "medium", "low", "unknown"].map((value) => ({ value, label: humanize(value) }))} />
                </> : null}
                <FilterSelect label="Currency" value={currency} onChange={setCurrency} options={["KES", "USD", "GBP", "EUR", "MULTI"].map((value) => ({ value, label: value }))} />
                <FilterSelect label="Evidence status" value={evidence} onChange={(value) => setEvidence(value as EvidenceFilter)} options={[
                  { value: "fresh", label: "Recently checked" },
                  { value: "acceptable", label: "Check before deciding" },
                  { value: "stale", label: "May be stale" },
                  { value: "unknown", label: "Status unknown" }
                ]} />
              </div>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex min-h-11 items-center gap-2 text-small text-ink2">
                  <SlidersHorizontal className="h-4 w-4" aria-hidden />
                  <span>Sort by</span>
                  <select value={loansOnly && sort === "yield" ? "freshness" : sort} onChange={(event) => setSort(event.target.value)} className="min-h-10 rounded-control border border-border bg-surface px-2.5 font-medium text-ink outline-none focus:border-primary">
                    <option value="freshness">Evidence freshness</option>
                    <option value="name">Name</option>
                    <option value="recently_updated">Recently updated</option>
                    <option value="minimum">Lowest published minimum</option>
                    {!loansOnly ? <option value="yield">Highest published rate</option> : null}
                  </select>
                </label>
                <div className="flex items-center gap-4">
                  <span className="text-small tabular-nums text-ink2" aria-live="polite">{loading ? "Updating results" : `${data.count} ${data.count === 1 ? "result" : "results"}`}</span>
                  {filtersActive ? (
                    <button type="button" onClick={resetFilters} className="min-h-11 text-small font-semibold text-primary underline decoration-borderStrong underline-offset-4">Reset filters</button>
                  ) : null}
                </div>
              </div>
            </div>

            {!data.ok ? (
              <div className="border-b border-border py-12" role="alert">
                <h3 className="text-subhead font-semibold text-ink">The product catalog could not be loaded.</h3>
                <p className="mt-2 text-small text-ink2">The evidence framework remains available. Try the catalog again when the API is reachable.</p>
                <button type="button" onClick={resetFilters} className="mt-5 min-h-11 rounded-control border border-border px-4 text-small font-semibold text-ink hover:border-borderStrong">Try again</button>
              </div>
            ) : data.results.length ? (
              <>
                <div className={`hidden overflow-x-auto md:block ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
                  <table className="w-full min-w-[1020px] border-collapse text-left text-small">
                    <thead>
                      <tr className="border-b border-border text-caption text-ink3">
                        <th className="px-4 py-3 font-medium">Product and provider</th>
                        <th className="px-4 py-3 font-medium">Published figure</th>
                        <th className="px-4 py-3 font-medium">{selectedCategory?.slug === "loans-credit" ? "Amount and term" : "Access and minimum"}</th>
                        <th className="px-4 py-3 font-medium">{selectedCategory?.slug === "loans-credit" ? "Obligations" : "Risk"}</th>
                        <th className="px-4 py-3 font-medium">Evidence</th>
                        <th className="px-4 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {data.results.map((product) => (
                        <ProductTableRow key={product.id} product={product} selected={selectedSlugs.includes(product.slug)} disabled={!selectedSlugs.includes(product.slug) && selectedSlugs.length >= 4} onToggle={() => onToggleCompare(product)} />
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className={`divide-y divide-border md:hidden ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
                  {data.results.map((product) => (
                    <ProductMobileRow key={product.id} product={product} selected={selectedSlugs.includes(product.slug)} disabled={!selectedSlugs.includes(product.slug) && selectedSlugs.length >= 4} onToggle={() => onToggleCompare(product)} />
                  ))}
                </div>
                <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-small text-ink2">
                    Showing <span className="font-semibold tabular-nums text-ink">{(page - 1) * PAGE_SIZE + 1}-{Math.min(page * PAGE_SIZE, data.count)}</span> of {data.count}
                  </p>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1 || loading} className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-border bg-surface text-ink hover:border-borderStrong disabled:cursor-not-allowed disabled:opacity-40" aria-label="Previous results page">
                      <ChevronLeft className="h-4 w-4" aria-hidden />
                    </button>
                    <span className="min-w-24 text-center text-small tabular-nums text-ink2">Page {page} of {totalPages}</span>
                    <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages || loading} className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-border bg-surface text-ink hover:border-borderStrong disabled:cursor-not-allowed disabled:opacity-40" aria-label="Next results page">
                      <ChevronRight className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="border-b border-border py-14 text-center">
                <h3 className="text-subhead font-semibold text-ink">No published products match these filters.</h3>
                <p className="mx-auto mt-2 max-w-lg text-small text-ink2">Reset the filters or inspect the category evidence model while more provider data is verified.</p>
                <button type="button" onClick={resetFilters} className="mt-5 min-h-11 rounded-control border border-border px-4 text-small font-semibold text-ink hover:border-borderStrong">Reset filters</button>
              </div>
            )}
          </>
        )}

        {selectedSlugs.length ? (
          <div className="sticky bottom-4 z-10 mt-6 flex flex-col gap-3 border border-borderStrong bg-surface p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between" role="status">
            <div>
              <p className="text-small font-semibold text-ink">{selectedSlugs.length}/4 products in your comparison</p>
              <p className="text-caption text-ink2">Select at least two to compare evidence side by side.</p>
            </div>
            <button type="button" onClick={onOpenCompare} disabled={selectedSlugs.length < 2} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-small font-semibold text-white hover:bg-primaryStrong disabled:cursor-not-allowed disabled:opacity-45">
              Compare selected <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: Array<{ value: string; label: string }> }) {
  return (
    <label>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="min-h-11 w-full rounded-control border border-border bg-surface px-3 text-small text-ink outline-none focus:border-primary">
        <option value="all">All {label.toLowerCase()}</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function ProductTableRow({ product, selected, disabled, onToggle }: { product: MarketplaceProduct; selected: boolean; disabled: boolean; onToggle: () => void }) {
  const date = rateDate(product);
  const loan = product.product_type === "loan" ? product.loan_terms : null;
  return (
    <tr className="align-top hover:bg-surfaceSubtle/70">
      <td className="px-4 py-5">
        <Link href={`/marketplace/products/${product.slug}`} className="font-semibold text-ink hover:text-primary">{product.name}</Link>
        <p className="mt-1 text-caption text-ink2">{product.provider_name ?? "Provider not published"}</p>
        <p className="mt-1 text-caption text-ink3">{productCategoryLabel(product)}</p>
      </td>
      <td className="px-4 py-5">
        <p className="font-semibold tabular-nums text-ink">{loan ? loanRate(loan) : formatRate(rateValue(product))}</p>
        <p className="mt-1 max-w-40 text-caption text-ink2">{loan ? "APR and total repayment: obtain a quote" : humanize(product.current_rate?.rate_type ?? product.yield_type ?? "unknown basis")}</p>
        <p className="mt-1 text-caption tabular-nums text-ink3">{date ? `${loan ? "Reviewed" : "Dated"} ${date}` : "Date not published"}</p>
      </td>
      <td className="px-4 py-5">
        {loan ? <>
          <p className="text-ink">{loan.maximum_term_months ? `Up to ${loan.maximum_term_months} ${loan.maximum_term_months === 1 ? "month" : "months"}` : "Term not published"}</p>
          <p className="mt-1 text-caption text-ink2">From {loanMoney(loan.minimum_amount)}</p>
          <p className="mt-1 text-caption text-ink2">Maximum: {loanMoney(loan.maximum_amount)}</p>
        </> : <>
          <p className="text-ink">{product.withdrawal_timeline || `${humanize(product.liquidity_level)} access`}</p>
          <p className="mt-1 text-caption text-ink2">Minimum {formatMoney(product.minimum_amount, product.currency)}</p>
        </>}
      </td>
      <td className="px-4 py-5">
        {loan ? <p className="max-w-56 text-caption leading-5 text-ink2">{loan.security}</p> : <>
          <p className="text-ink">{humanize(product.risk_level)} risk</p>
          <p className="mt-1 text-caption text-ink2">{humanize(product.liquidity_level)} liquidity</p>
        </>}
      </td>
      <td className="px-4 py-5">
        <EvidenceStatus product={product} />
        <p className="mt-2 max-w-40 text-caption text-ink2">{humanize(sourceConfidence(product) || "unknown source")}</p>
        {loan ? <p className="mt-1 text-caption text-warning">{loan.missing_fields.length} facts to verify</p> : null}
      </td>
      <td className="px-4 py-5">
        <div className="flex min-w-44 justify-end gap-2">
          <Link href={`/marketplace/products/${product.slug}`} className="inline-flex min-h-11 items-center rounded-control border border-border px-3 font-semibold text-ink hover:border-borderStrong">Details</Link>
          <button type="button" onClick={onToggle} disabled={disabled} aria-pressed={selected} className={`inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${selected ? "border border-primary bg-primarySoft text-primary" : "border border-border text-ink hover:border-borderStrong"}`}>
            {selected ? <Check className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
            {selected ? "Selected" : "Compare"}
          </button>
        </div>
      </td>
    </tr>
  );
}

function ProductMobileRow({ product, selected, disabled, onToggle }: { product: MarketplaceProduct; selected: boolean; disabled: boolean; onToggle: () => void }) {
  const date = rateDate(product);
  const loan = product.product_type === "loan" ? product.loan_terms : null;
  return (
    <article className="py-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link href={`/marketplace/products/${product.slug}`} className="text-subhead font-semibold text-ink hover:text-primary">{product.name}</Link>
          <p className="mt-1 text-small text-ink2">{product.provider_name ?? "Provider not published"}</p>
          <p className="mt-1 text-caption text-ink3">{productCategoryLabel(product)}</p>
        </div>
        <button type="button" onClick={onToggle} disabled={disabled} aria-pressed={selected} className={`inline-flex h-11 w-11 flex-none items-center justify-center rounded-control border ${selected ? "border-primary bg-primarySoft text-primary" : "border-border text-ink"}`} aria-label={selected ? `Remove ${product.name} from comparison` : `Add ${product.name} to comparison`}>
          {selected ? <Check className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
        </button>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 text-small">
        {loan ? loanFacts(loan).slice(0, 5).map((fact) => (
          <div key={fact.key} className="min-w-0"><dt className="text-caption text-ink3">{fact.label}</dt><dd className="mt-1 break-words text-ink">{fact.value}</dd></div>
        )) : <>
        <div><dt className="text-caption text-ink3">Published figure</dt><dd className="mt-1 font-semibold tabular-nums text-ink">{formatRate(rateValue(product))}</dd><dd className="text-caption text-ink2">{date ? `Dated ${date}` : "Date not published"}</dd></div>
        <div><dt className="text-caption text-ink3">Access</dt><dd className="mt-1 text-ink">{product.withdrawal_timeline || humanize(product.liquidity_level)}</dd></div>
        <div><dt className="text-caption text-ink3">Minimum</dt><dd className="mt-1 text-ink">{formatMoney(product.minimum_amount, product.currency)}</dd></div>
        <div><dt className="text-caption text-ink3">Risk</dt><dd className="mt-1 text-ink">{humanize(product.risk_level)}</dd></div>
        </>}
      </dl>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
        <EvidenceStatus product={product} />
        <div className="flex gap-3">
          <Link href={`/marketplace/products/${product.slug}`} className="inline-flex min-h-11 items-center text-small font-semibold text-primary">Details</Link>
          {product.product_type !== "loan" ? <Link href={`/simulate/${product.slug}`} className="inline-flex min-h-11 items-center text-small font-semibold text-primary">Simulate</Link> : null}
        </div>
      </div>
    </article>
  );
}

function EvidenceStatus({ product }: { product: MarketplaceProduct }) {
  const needsReview = product.freshness_status === "stale" || product.freshness_status === "unknown" || !rateDate(product);
  const Icon = needsReview ? FileWarning : ShieldCheck;
  return (
    <span className={`inline-flex items-center gap-2 text-caption font-semibold ${needsReview ? "text-warning" : "text-emerald"}`}>
      <Icon className="h-4 w-4" aria-hidden /> {evidenceLabel(product)}
    </span>
  );
}
