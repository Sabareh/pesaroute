"use client";

import { AlertTriangle, Check, ChevronRight, Plus, Save, Search, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ErrorState, LoadingState } from "../../components/maliprime";
import { getMarketplaceCompare, getMarketplaceProducts, type MarketplaceProduct } from "../../lib/api";
import { saveComparisonBrief } from "../../lib/comparisonBrief";
import { GOAL_LABELS, TIMELINE_LABELS, ACCESS_LABELS, requirementsFromPlan } from "../../lib/comparisonRequirements";
import { ComparisonAmountControl } from "../ComparisonAmountControl";
import { NoAdviceNote } from "../_components";
import {
  comparisonSectionsForRows,
  comparisonFieldDiffers,
  comparisonFieldsForRows,
  formatComparisonMoney,
  isMissingComparisonValue,
  missingComparisonEvidence,
  type MarketplaceComparisonRow
} from "../comparisonModel";

const PURPOSES = ["Not set", ...Object.values(GOAL_LABELS)];
const TIMELINES = ["Not set", ...Object.values(TIMELINE_LABELS)];
const ACCESS_NEEDS = ["Not set", ...Object.values(ACCESS_LABELS)];
const DOWNSIDES = ["Not set", "Avoid losing principal", "Accept limited fluctuation", "Accept meaningful volatility"];

function normalized(value: string): string {
  return value.trim().toLowerCase();
}

export function CompareBuilder({ initialSlugs, initialAmount = "100000" }: { initialSlugs: string[]; initialAmount?: string }) {
  const parsedInitialAmount = Number(initialAmount);
  const startingAmount = Number.isFinite(parsedInitialAmount) && parsedInitialAmount > 0 && parsedInitialAmount <= 1_000_000_000
    ? String(Math.round(parsedInitialAmount * 100) / 100)
    : "100000";
  const [slugs, setSlugs] = useState<string[]>(initialSlugs.slice(0, 4));
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [timeline, setTimeline] = useState(TIMELINES[0]);
  const [accessNeed, setAccessNeed] = useState(ACCESS_NEEDS[0]);
  const [downside, setDownside] = useState(DOWNSIDES[0]);
  const [rows, setRows] = useState<MarketplaceComparisonRow[]>([]);
  const [note, setNote] = useState("");
  const [options, setOptions] = useState<MarketplaceProduct[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [comparisonError, setComparisonError] = useState(false);
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saved">("idle");
  const [amountInput, setAmountInput] = useState(startingAmount);
  const [amountApplied, setAmountApplied] = useState(startingAmount);
  const [amountError, setAmountError] = useState("");

  useEffect(() => {
    // Both workspaces synchronise this session record. Never invent absent constraints.
    try {
      const stored = sessionStorage.getItem("pesaroute_simulator_workspace_v1");
      const requirements = requirementsFromPlan(stored ? JSON.parse(stored)?.plan : null);
      setPurpose(requirements.purpose);
      setTimeline(requirements.timeline);
      setAccessNeed(requirements.access);
    } catch { /* Keep each requirement explicitly unset if storage is unavailable. */ }
  }, []);

  const load = useCallback(async () => {
    if (slugs.length < 2) {
      setRows([]);
      setComparisonError(false);
      return;
    }
    setLoading(true);
    setComparisonError(false);
    const data = await getMarketplaceCompare(slugs, amountApplied || undefined);
    const nextRows = ((data.rows as MarketplaceComparisonRow[]) ?? []).sort(
      (a, b) => slugs.indexOf(a.product.slug) - slugs.indexOf(b.product.slug)
    );
    setRows(nextRows);
    setNote(String(data.comparison_note ?? ""));
    setComparisonError(nextRows.length < 2);
    setLoading(false);
  }, [amountApplied, slugs]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const controller = new AbortController();
    setCatalogLoading(true);
    void getMarketplaceProducts({ sort: "name", page_size: "100" }, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setOptions(data.results);
      })
      .finally(() => {
        if (!controller.signal.aborted) setCatalogLoading(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    setSaveState("idle");
  }, [purpose, timeline, accessNeed, downside, slugs]);

  const selectedProducts = useMemo(
    () => slugs.map((slug) => options.find((option) => option.slug === slug) ?? rows.find((row) => row.product.slug === slug)?.product).filter(Boolean) as MarketplaceProduct[],
    [options, rows, slugs]
  );

  const matchingOptions = useMemo(() => {
    const query = normalized(productSearch);
    if (query.length < 2) return [];
    return options
      .filter((option) => !slugs.includes(option.slug))
      .filter((option) => normalized(`${option.name} ${option.provider_name ?? ""} ${option.category_name ?? ""}`).includes(query))
      .slice(0, 6);
  }, [options, productSearch, slugs]);

  const applicableFields = comparisonFieldsForRows(rows);
  const loansOnly = rows.length > 0 && rows.every(({ product }) => product.product_type === "loan");
  const visibleFields = differencesOnly && rows.length > 1
    ? applicableFields.filter((field) => comparisonFieldDiffers(field, rows))
    : applicableFields;
  const visibleSections = comparisonSectionsForRows(rows).map((section) => ({
    ...section,
    fields: visibleFields.filter((field) => field.section === section.key)
  })).filter((section) => section.fields.length > 0);
  const missingEvidenceCount = rows.reduce(
    (total, row) => total + (row.product.product_type === "loan" ? missingComparisonEvidence(row).length : applicableFields.filter((field) => isMissingComparisonValue(field.get(row))).length),
    0
  );
  const staleCount = rows.filter((row) => ["stale", "unknown"].includes(row.product.freshness_status)).length;
  const questions = Array.from(new Set(rows.flatMap((row) => row.questions_to_ask ?? []))).slice(0, 8);

  function addProduct(slug: string) {
    if (slugs.length >= 4 || slugs.includes(slug)) return;
    setSlugs((current) => [...current, slug]);
    setProductSearch("");
  }

  function removeProduct(slug: string) {
    setSlugs((current) => current.filter((value) => value !== slug));
  }

  function saveBrief() {
    saveComparisonBrief({
      purpose,
      timeline,
      accessNeed,
      downside,
      amountMode: !loansOnly && amountApplied ? "exact" : "hidden",
      amount: loansOnly ? "" : amountApplied,
      products: rows.map((row) => ({ slug: row.product.slug, name: row.product.name, provider: row.product.provider_name })),
      missingEvidenceCount,
      staleCount,
      questions
    });
    setSaveState("saved");
  }

  function applyAmount() {
    const amount = Number(amountInput);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000_000) {
      setAmountError("Enter an amount between KES 1 and KES 1,000,000,000.");
      return;
    }
    setAmountError("");
    setAmountApplied(String(Math.round(amount * 100) / 100));
  }

  return (
    <div className="flex w-full flex-col gap-8 pb-8">
      <header className="border-b border-border pb-7">
        <h1 className="pr-page-title max-w-4xl">Compare evidence against the job your money must do.</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-textSecondary">Choose two to four products. PesaRoute shows the differences and missing facts; it does not choose a winner.</p>
        <p className="mt-3 text-sm font-semibold text-primary">{slugs.length}/4 products selected</p>
      </header>

      <section aria-labelledby="requirements-title" className="border-b border-border pb-8">
        <div className="max-w-3xl">
          <h2 id="requirements-title" className="text-2xl font-semibold text-textPrimary">What must this money do?</h2>
          <p className="mt-2 text-sm leading-6 text-textSecondary">These are your comparison requirements, not a risk score or recommendation.</p>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <SelectField label="Purpose" value={purpose} options={PURPOSES} onChange={setPurpose} />
          <SelectField label="When you may need it" value={timeline} options={TIMELINES} onChange={setTimeline} />
          <SelectField label="Access you need" value={accessNeed} options={ACCESS_NEEDS} onChange={setAccessNeed} />
          <SelectField label="Downside boundary" value={downside} options={DOWNSIDES} onChange={setDownside} />
        </div>
        {!loansOnly ? <div className="mt-7 border-t border-border pt-6">
          <ComparisonAmountControl
            value={amountInput}
            appliedValue={amountApplied}
            error={amountError}
            onChange={setAmountInput}
            onApply={applyAmount}
          />
        </div> : <p className="mt-7 border-t border-border pt-6 text-sm text-textSecondary">No borrowing estimate is calculated. Request a written lender quote with APR, all charges and total repayment.</p>}
      </section>

      <section aria-labelledby="products-title" className="border-b border-border pb-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 id="products-title" className="text-2xl font-semibold text-textPrimary">Products in this comparison</h2>
            <p className="mt-2 text-sm text-textSecondary">Add at least two. Four is the maximum because more becomes difficult to inspect carefully.</p>
          </div>
          <Link href="/marketplace/finder" className="text-sm font-semibold text-primary underline decoration-borderStrong underline-offset-4 hover:decoration-primary">Find products by purpose</Link>
        </div>

        {selectedProducts.length > 0 ? (
          <div className="mt-5 divide-y divide-border border-y border-border">
            {selectedProducts.map((product) => (
              <div key={product.slug} className="flex min-h-14 items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-textPrimary">{product.name}</p>
                  <p className="mt-0.5 break-words text-xs text-textTertiary">{product.provider_name ?? "Provider not published"} · {product.category_name ?? "Category not published"}</p>
                </div>
                <button type="button" onClick={() => removeProduct(product.slug)} aria-label={`Remove ${product.name} from comparison`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border text-textSecondary hover:border-danger hover:text-danger">
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {slugs.length < 4 ? (
          <div className="mt-5 max-w-3xl">
            <label className="text-xs font-semibold text-textSecondary" htmlFor="comparison-product-search">Search by product, provider, or category</label>
            <div className="mt-2 flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
              <Search className="h-4 w-4 shrink-0 text-textTertiary" aria-hidden />
              <input id="comparison-product-search" value={productSearch} onChange={(event) => setProductSearch(event.target.value)} maxLength={120} placeholder="Try money market fund, Treasury bill, or a provider name" className="min-w-0 flex-1 bg-transparent text-base text-textPrimary placeholder:text-textTertiary focus:outline-none" />
            </div>
            {productSearch.trim().length < 2 ? (
              <p className="mt-3 text-sm text-textTertiary">Type at least two characters to search the directory.</p>
            ) : catalogLoading ? <p className="mt-3 text-sm text-textTertiary">Loading product directory...</p> : (
              <div className="mt-2 divide-y divide-border border-y border-border">
                {matchingOptions.map((option) => (
                  <button key={option.slug} type="button" onClick={() => addProduct(option.slug)} className="flex min-h-14 w-full items-center justify-between gap-3 py-3 text-left hover:bg-surfaceSubtle">
                    <span className="min-w-0">
                      <span className="block break-words text-sm font-semibold text-textPrimary">{option.name}</span>
                      <span className="mt-0.5 block break-words text-xs text-textTertiary">{option.provider_name ?? "Provider not published"} · {option.category_name ?? "Category not published"}</span>
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border text-primary"><Plus className="h-4 w-4" aria-hidden /></span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </section>

      {slugs.length < 2 ? (
        <section className="border-y border-border py-5" aria-live="polite">
          <p className="text-sm text-textSecondary">Add {2 - slugs.length} more product{2 - slugs.length === 1 ? "" : "s"} to open the evidence view.</p>
        </section>
      ) : loading ? (
        <LoadingState label="Building your evidence comparison..." />
      ) : comparisonError ? (
        <ErrorState message="The selected products could not be compared. Check that they are still published, then try again." onRetry={() => void load()} />
      ) : rows.length >= 2 ? (
        <section aria-labelledby="evidence-title" className="space-y-6">
          <div className="grid gap-4 border-y border-border bg-surfaceSubtle px-4 py-5 sm:grid-cols-2 lg:grid-cols-4">
            <EvidenceSummary label="Products" value={String(rows.length)} note="No ranking is applied" />
            <EvidenceSummary label="Missing facts" value={String(missingEvidenceCount)} note="Resolve before acting" tone={missingEvidenceCount ? "caution" : "default"} />
            <EvidenceSummary label="Stale or unknown" value={String(staleCount)} note="Recheck source dates" tone={staleCount ? "caution" : "default"} />
            {loansOnly ? <EvidenceSummary label="Borrowing estimate" value="Not calculated" note="A lender quote is required" /> : <EvidenceSummary label="Shared illustration" value={formatComparisonMoney(amountApplied, "KES")} note="One-year MMF estimate" />}
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 id="evidence-title" className="text-2xl font-semibold text-textPrimary">Evidence by decision dimension</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-textSecondary">{note || "Read across each dimension. A missing or stale fact becomes a question to verify."}</p>
            </div>
            <div className="inline-flex self-start rounded-md border border-border bg-surface p-1" aria-label="Comparison view">
              <button type="button" onClick={() => setDifferencesOnly(true)} aria-pressed={differencesOnly} className={`min-h-10 rounded-[4px] px-3 text-sm font-semibold ${differencesOnly ? "bg-primary text-white" : "text-textSecondary hover:bg-surfaceSubtle"}`}>Differences only</button>
              <button type="button" onClick={() => setDifferencesOnly(false)} aria-pressed={!differencesOnly} className={`min-h-10 rounded-[4px] px-3 text-sm font-semibold ${!differencesOnly ? "bg-primary text-white" : "text-textSecondary hover:bg-surfaceSubtle"}`}>All evidence</button>
            </div>
          </div>

          <div className="hidden overflow-x-auto border border-border bg-surface md:block">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr className="bg-surfaceSubtle">
                  <th className="w-[230px] border-b border-border p-4 text-left text-xs font-semibold text-textSecondary">Decision dimension</th>
                  {rows.map((row) => <th key={row.product.slug} className="border-b border-border p-4 text-left text-sm font-semibold text-textPrimary">{row.product.name}</th>)}
                </tr>
              </thead>
              {visibleSections.map((section) => (
                <tbody key={section.key}>
                  <tr className="border-b border-border bg-stageCompareSoft/35">
                    <th colSpan={rows.length + 1} className="px-4 py-3 text-left">
                      <span className="text-xs font-semibold uppercase text-stageCompare">{section.label}</span>
                      <span className="ml-3 text-xs font-normal normal-case text-textTertiary">{section.description}</span>
                    </th>
                  </tr>
                  {section.fields.map((field) => (
                    <tr key={field.key}>
                      <th scope="row" className="border-b border-border p-4 text-left align-top font-normal">
                        <span className="block font-semibold text-textPrimary">{field.label}</span>
                        <span className="mt-1 block text-xs leading-5 text-textTertiary">{field.why}</span>
                      </th>
                      {rows.map((row) => {
                        const value = field.get(row);
                        const missing = isMissingComparisonValue(value);
                        return <td key={row.product.slug} className={`border-b border-border p-4 align-top leading-6 ${missing ? "font-semibold text-amber" : "text-textPrimary"}`}>{value}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>

          <div className="border-y border-border md:hidden">
            {visibleSections.map((section) => (
              <section key={section.key} className="border-b border-border py-5 last:border-b-0">
                <p className="text-xs font-semibold uppercase text-stageCompare">{section.label}</p>
                <p className="mt-1 text-xs leading-5 text-textTertiary">{section.description}</p>
                <div className="mt-3 divide-y divide-border">
                  {section.fields.map((field) => (
                    <article key={field.key} className="py-4">
                      <h3 className="text-sm font-semibold text-textPrimary">{field.label}</h3>
                      <p className="mt-1 text-xs leading-5 text-textTertiary">{field.why}</p>
                      <dl className="mt-3 divide-y divide-border border-y border-border bg-surface px-3">
                        {rows.map((row) => {
                          const value = field.get(row);
                          const missing = isMissingComparisonValue(value);
                          return (
                            <div key={row.product.slug} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 py-3">
                              <dt className="break-words text-xs font-semibold text-textSecondary">{row.product.name}</dt>
                              <dd className={`break-words text-right text-sm ${missing ? "font-semibold text-amber" : "text-textPrimary"}`}>{value}</dd>
                            </div>
                          );
                        })}
                      </dl>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <section aria-labelledby="questions-title" className="border-y border-border py-6">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div>
                <h2 id="questions-title" className="text-xl font-semibold text-textPrimary">Questions this comparison should leave you with</h2>
                {questions.length ? (
                  <ul className="mt-4 divide-y divide-border border-y border-border">
                    {questions.map((question) => <li key={question} className="flex gap-3 py-3 text-sm leading-6 text-textSecondary"><ChevronRight className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />{question}</li>)}
                  </ul>
                ) : <p className="mt-3 text-sm text-textSecondary">Check source dates, fees, access, provider status, and what could delay your money.</p>}
              </div>
              <aside className="border border-border bg-surfaceSubtle p-5">
                <h3 className="text-base font-semibold text-textPrimary">Save this Comparison Brief</h3>
                <p className="mt-2 text-sm leading-6 text-textSecondary">Keep your requirements, products, missing evidence, and questions together on this device.</p>
                <button type="button" onClick={saveBrief} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-white hover:bg-primaryDark">
                  {saveState === "saved" ? <Check className="h-4 w-4" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
                  {saveState === "saved" ? "Brief saved" : "Save Comparison Brief"}
                </button>
                {saveState === "saved" ? <Link href="/marketplace/brief" className="mt-3 inline-flex text-sm font-semibold text-primary underline underline-offset-4">Open your brief</Link> : null}
              </aside>
            </div>
          </section>
        </section>
      ) : null}

      <NoAdviceNote />
    </div>
  );
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className="text-xs font-semibold text-textSecondary">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 min-h-11 w-full rounded-md border border-border bg-surface px-3 text-base font-normal text-textPrimary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15">
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

function EvidenceSummary({ label, value, note, tone = "default" }: { label: string; value: string; note: string; tone?: "default" | "caution" }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold text-textTertiary">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        {tone === "caution" ? <AlertTriangle className="h-4 w-4 text-amber" aria-hidden /> : null}
        <p className={`text-2xl font-semibold tabular-nums ${tone === "caution" ? "text-amber" : "text-textPrimary"}`}>{value}</p>
      </div>
      <p className="mt-1 text-xs text-textSecondary">{note}</p>
    </div>
  );
}
