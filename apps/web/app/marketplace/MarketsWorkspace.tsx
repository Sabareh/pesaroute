"use client";

import MotionTrack from "../components/MotionTrack";
import TopicArt from "../components/TopicArt";
import ColorRibbon from "../components/ColorRibbon";
import EvidenceWalkthrough from "../components/EvidenceWalkthrough";

import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ExternalLink,
  FileQuestion,
  ListFilter,
  LockKeyhole,
  Scale,
  Search,
  ShieldCheck,
  X
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type KeyboardEvent } from "react";

import {
  addToWatchlist,
  fetchProducts,
  getMarketplaceCompare,
  listWatchlist,
  removeFromWatchlist,
  type MarketplaceListResponse,
  type MarketplaceProduct
} from "../lib/api";
import { useAuth } from "../lib/auth";
import { NoAdviceNote } from "./_components";
import { ComparisonAmountControl } from "./ComparisonAmountControl";
import { MobileEvidenceComparison } from "./MobileEvidenceComparison";
import { MarketplaceResearch } from "./MarketplaceResearch";
import {
  comparisonSectionsForRows,
  comparisonFieldDiffers,
  comparisonFieldsForRows,
  isMissingComparisonValue,
  missingComparisonEvidence,
  type MarketplaceComparisonRow
} from "./comparisonModel";
import {
  MARKETPLACE_CATEGORIES,
  marketplaceCategoryCount,
  marketplaceCategoryForType,
  type MarketplaceCategory
} from "./marketplaceConfig";

export type MarketsWorkspaceTab = "find" | "explore" | "compare" | "verify";

type PlanState = {
  goal: "emergency_buffer" | "near_term_goal" | "steady_growth" | "group_goal" | "income";
  amountMode: "range" | "private";
  amountRange: "under_20k" | "20k_100k" | "100k_500k" | "over_500k";
  timeline: "under_3_months" | "3_to_12_months" | "1_to_3_years" | "over_3_years";
  access: "anytime" | "within_a_week" | "at_maturity" | "not_sure";
  emergencyContext: "separate_buffer" | "building_buffer" | "using_same_money" | "not_sure";
};

type WatchItem = {
  id: number;
  product: Record<string, unknown>;
  rate_changed?: boolean;
  stale?: boolean;
};

const MARKETPLACE_KEY = "pesaroute_marketplace_workspace_v1";
const SIMULATOR_KEY = "pesaroute_simulator_workspace_v1";

const DEFAULT_PLAN: PlanState = {
  goal: "near_term_goal",
  amountMode: "range",
  amountRange: "20k_100k",
  timeline: "3_to_12_months",
  access: "within_a_week",
  emergencyContext: "building_buffer"
};

const TABS = [
  { id: "find", label: "Find", Icon: Search },
  { id: "explore", label: "Explore", Icon: ListFilter },
  { id: "compare", label: "Compare", Icon: Scale },
  { id: "verify", label: "Verify", Icon: ShieldCheck }
] as const;

const GOALS = [
  { value: "emergency_buffer", label: "Build an emergency buffer" },
  { value: "near_term_goal", label: "Fund a goal within three years" },
  { value: "steady_growth", label: "Grow money over the long term" },
  { value: "group_goal", label: "Plan with a chama or group" },
  { value: "income", label: "Explore a regular income route" }
] as const;

const AMOUNTS = [
  { value: "under_20k", label: "Under KES 20,000" },
  { value: "20k_100k", label: "KES 20,000 - 100,000" },
  { value: "100k_500k", label: "KES 100,000 - 500,000" },
  { value: "over_500k", label: "Over KES 500,000" }
] as const;

const TIMELINES = [
  { value: "under_3_months", label: "Under 3 months" },
  { value: "3_to_12_months", label: "3 - 12 months" },
  { value: "1_to_3_years", label: "1 - 3 years" },
  { value: "over_3_years", label: "More than 3 years" }
] as const;

const ACCESS_OPTIONS = [
  { value: "anytime", label: "I may need it at any time" },
  { value: "within_a_week", label: "Within a week is acceptable" },
  { value: "at_maturity", label: "I can wait until maturity" },
  { value: "not_sure", label: "I am not sure yet" }
] as const;

function optionLabel<T extends readonly { value: string; label: string }[]>(options: T, value: string) {
  return options.find((option) => option.value === value)?.label ?? value;
}

function humanize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function productDate(product: MarketplaceProduct) {
  if (product.product_type === "loan") return product.loan_terms?.checked_on;
  return product.current_rate?.snapshot_date ?? product.yield_snapshot_date;
}

function planSummary(plan: PlanState) {
  const amount = plan.amountMode === "private" ? "Amount kept private" : optionLabel(AMOUNTS, plan.amountRange);
  return `${optionLabel(GOALS, plan.goal)} | ${amount} | ${optionLabel(TIMELINES, plan.timeline)} | ${optionLabel(ACCESS_OPTIONS, plan.access)}`;
}

function isWorkspaceTab(value: string): value is MarketsWorkspaceTab {
  return TABS.some((tab) => tab.id === value);
}

export function MarketsWorkspace({
  initialData,
  category,
  initialTab = category ? "explore" : "find"
}: {
  initialData: MarketplaceListResponse;
  category?: MarketplaceCategory;
  initialTab?: MarketsWorkspaceTab;
}) {
  const { token, ready: authReady, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<MarketsWorkspaceTab>(initialTab);
  const [plan, setPlan] = useState<PlanState>(DEFAULT_PLAN);
  const [planAvailable, setPlanAvailable] = useState(false);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [knownProducts, setKnownProducts] = useState<Record<string, MarketplaceProduct>>(() => Object.fromEntries(initialData.results.map((product) => [product.slug, product])));
  const [compareRows, setCompareRows] = useState<MarketplaceComparisonRow[]>([]);
  const [compareLoading, setCompareLoading] = useState(false);
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [comparisonAmountInput, setComparisonAmountInput] = useState("100000");
  const [comparisonAmountApplied, setComparisonAmountApplied] = useState("100000");
  const [comparisonAmountError, setComparisonAmountError] = useState("");
  const [restored, setRestored] = useState(false);
  const [notice, setNotice] = useState("");
  const [watchItems, setWatchItems] = useState<WatchItem[]>([]);
  const [watchLoading, setWatchLoading] = useState(false);
  const [watchBusySlug, setWatchBusySlug] = useState("");

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.slice(1);
      setActiveTab(isWorkspaceTab(hash) ? hash : initialTab);
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);

    let cancelled = false;
    async function restore() { try {
      const savedMarketplace = sessionStorage.getItem(MARKETPLACE_KEY);
      if (savedMarketplace) {
        const parsed = JSON.parse(savedMarketplace) as { selectedSlugs?: string[] };
        if (Array.isArray(parsed.selectedSlugs)) setSelectedSlugs(parsed.selectedSlugs.slice(0, 4));
      }
      const savedSimulator = sessionStorage.getItem(SIMULATOR_KEY);
      if (savedSimulator) {
        const parsed = JSON.parse(savedSimulator) as { plan?: Partial<PlanState>; compareSlugs?: string[]; compareIds?: number[] };
        if (Array.isArray(parsed.compareSlugs)) setSelectedSlugs(parsed.compareSlugs.filter((slug) => typeof slug === "string").slice(0, 4));
        else if (Array.isArray(parsed.compareIds)) {
          const { products } = await fetchProducts({});
          if (cancelled) return;
          setSelectedSlugs(products.filter((product) => parsed.compareIds?.includes(product.id)).map((product) => product.slug).slice(0, 4));
        }
        if (parsed.plan) {
          setPlan({ ...DEFAULT_PLAN, ...parsed.plan });
          setPlanAvailable(true);
        }
      }
    } catch {
      // Session continuity is optional; the workspace remains usable without browser storage.
    }
    if (!cancelled) setRestored(true);
    }
    void restore();
    return () => { cancelled = true; window.removeEventListener("hashchange", syncHash); };
  }, [initialTab]);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(MARKETPLACE_KEY, JSON.stringify({ selectedSlugs }));
      const saved = sessionStorage.getItem(SIMULATOR_KEY);
      const simulator = saved ? JSON.parse(saved) as Record<string, unknown> : {};
      const compareIds = selectedSlugs.map((slug) => knownProducts[slug]?.id).filter((id): id is number => Number.isInteger(id));
      const nextSimulator = { ...simulator, ...(planAvailable ? { plan } : {}), compareIds, compareSlugs: selectedSlugs };
      sessionStorage.setItem(SIMULATOR_KEY, JSON.stringify(nextSimulator));
    } catch {
      // The selected products still work for this page when browser storage is unavailable.
    }
  }, [knownProducts, plan, planAvailable, restored, selectedSlugs]);

  useEffect(() => {
    if (!selectedSlugs.length) {
      setCompareRows([]);
      return;
    }
    let cancelled = false;
    setCompareLoading(true);
    void getMarketplaceCompare(selectedSlugs, comparisonAmountApplied)
      .then((response) => {
        if (cancelled) return;
        const rows = ((response.rows as MarketplaceComparisonRow[]) ?? []).sort((a, b) => selectedSlugs.indexOf(a.product.slug) - selectedSlugs.indexOf(b.product.slug));
        setCompareRows(rows);
        setKnownProducts((current) => ({ ...current, ...Object.fromEntries(rows.map((row) => [row.product.slug, row.product])) }));
      })
      .finally(() => {
        if (!cancelled) setCompareLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [comparisonAmountApplied, selectedSlugs]);

  const refreshWatchlist = useCallback(async () => {
    if (!token) {
      setWatchItems([]);
      return;
    }
    setWatchLoading(true);
    const response = await listWatchlist(token);
    setWatchItems(response.results as WatchItem[]);
    setWatchLoading(false);
  }, [token]);

  useEffect(() => {
    if (activeTab === "verify" && authReady && token) void refreshWatchlist();
  }, [activeTab, authReady, refreshWatchlist, token]);

  const facets = initialData.facets?.product_types ?? {};
  const totalPublished = Object.values(facets).reduce((total, count) => total + count, 0) || initialData.count;
  const selectedProducts = useMemo(
    () => selectedSlugs.map((slug) => knownProducts[slug]).filter(Boolean),
    [knownProducts, selectedSlugs]
  );

  function openTab(tab: MarketsWorkspaceTab) {
    setActiveTab(tab);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${tab}`);
    window.requestAnimationFrame(() => document.getElementById("markets-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let target = index;
    if (event.key === "ArrowRight") target = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") target = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = TABS.length - 1;
    else return;
    event.preventDefault();
    const tab = TABS[target].id;
    openTab(tab);
    document.getElementById(`markets-tab-${tab}`)?.focus();
  }

  function toggleCompare(product: MarketplaceProduct) {
    setKnownProducts((current) => ({ ...current, [product.slug]: product }));
    setSelectedSlugs((current) => {
      if (current.includes(product.slug)) return current.filter((slug) => slug !== product.slug);
      if (current.length >= 4) {
        setNotice("You can compare up to four products at a time. Remove one before adding another.");
        window.setTimeout(() => setNotice(""), 4500);
        return current;
      }
      return [...current, product.slug];
    });
  }

  function removeSelected(slug: string) {
    setSelectedSlugs((current) => current.filter((value) => value !== slug));
  }

  function updatePlan<K extends keyof PlanState>(key: K, value: PlanState[K]) {
    setPlan((current) => ({ ...current, [key]: value }));
    setPlanAvailable(true);
  }

  function applyComparisonAmount() {
    const amount = Number(comparisonAmountInput);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000_000) {
      setComparisonAmountError("Enter an amount between KES 1 and KES 1,000,000,000.");
      return;
    }
    setComparisonAmountError("");
    setComparisonAmountApplied(String(Math.round(amount * 100) / 100));
  }

  async function toggleWatch(product: MarketplaceProduct) {
    if (!token) return;
    const existing = watchItems.find((item) => String(item.product.slug) === product.slug);
    setWatchBusySlug(product.slug);
    try {
      if (existing) await removeFromWatchlist(existing.id, token);
      else await addToWatchlist(product.slug, "", token);
      await refreshWatchlist();
    } finally {
      setWatchBusySlug("");
    }
  }

  return (
    <div id="markets-workspace" data-session-ready={restored} className="scroll-mt-24">
      <header className="border-b border-border">
        {category ? (
          <Link href="/marketplace#explore" className="mb-5 inline-flex min-h-11 items-center gap-2 text-small font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All market categories
          </Link>
        ) : null}
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_200px] sm:items-center">
          <div>
            <h1 className="pr-page-title max-w-4xl">
              {category ? `Research ${category.title.toLowerCase()} with the evidence beside them.` : "Research Kenyan products with the evidence beside them."}
            </h1>
            <p className="mt-4 hidden max-w-3xl text-body text-ink2 sm:block">
              {category ? category.description : "Find a product category, inspect published terms and sources, compare two to four products, then resolve missing evidence before you continue to a simulation or provider."}
            </p>
          </div>
          <TopicArt subject={category?.title || "evidence"} className="hidden aspect-[2/1] sm:block" />
        </div>

        <ColorRibbon variant="accent" tone="cool" />
        <dl className="mt-4 hidden border-y border-border sm:grid sm:grid-cols-3">
          <div className="border-b border-border py-4 sm:border-b-0 sm:border-r sm:px-5 sm:first:pl-0">
            <dt className="text-caption text-ink3">Published catalog</dt>
            <dd className="mt-1 text-subhead font-semibold tabular-nums text-ink">{category ? initialData.count : totalPublished} products</dd>
          </div>
          <div className="border-b border-border py-4 sm:border-b-0 sm:border-r sm:px-5">
            <dt className="text-caption text-ink3">Comparison boundary</dt>
            <dd className="mt-1 text-subhead font-semibold text-ink">2 - 4 products</dd>
          </div>
          <div className="py-4 sm:pl-5">
            <dt className="text-caption text-ink3">Current shortlist</dt>
            <dd className="mt-1 text-subhead font-semibold tabular-nums text-ink">{selectedSlugs.length} selected</dd>
          </div>
        </dl>
      </header>

      {category ? <CategoryEvidence category={category} /> : null}

      <section aria-label="Session plan" className="flex items-center justify-between gap-3 border-b border-border py-2">
        <div className="flex items-start gap-3">
          <LockKeyhole className="mt-0.5 h-5 w-5 flex-none text-ink3" aria-hidden />
          <div>
            <p className="text-small font-semibold text-ink">{planAvailable ? "Session plan in use" : "Research without a saved plan"}</p>
            <p className="mt-1 hidden text-caption text-ink2 sm:block">{planAvailable ? planSummary(plan) : "You can research the full catalog or set a private amount range and access need first."}</p>
          </div>
        </div>
        <Link href="/simulate#plan" className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-primary">
          {planAvailable ? "Edit in Simulate" : "Set a plan"} <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>

      <div className="sticky top-16 z-20 -mx-5 border-b border-border bg-background px-5 sm:-mx-8 sm:px-8">
        <MotionTrack value={activeTab} className="overflow-x-auto"><div role="tablist" aria-label="Markets workspace" className="flex">
          {TABS.map(({ id, label, Icon }, index) => (
            <button
              key={id}
              id={`markets-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              aria-controls={`markets-panel-${id}`}
              tabIndex={activeTab === id ? 0 : -1}
              onClick={() => openTab(id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={`inline-flex min-h-14 min-w-[5.125rem] flex-none items-center justify-center gap-2 px-1 text-small font-semibold transition-colors sm:min-w-32 sm:px-4 ${activeTab === id ? "text-primary" : "text-ink2 hover:text-ink"}`}
            >
              <Icon className="h-4 w-4" aria-hidden /> {label}
              {id === "compare" && selectedSlugs.length ? <span className="hidden tabular-nums sm:inline">({selectedSlugs.length})</span> : null}
            </button>
          ))}
        </div></MotionTrack>
      </div>

      {notice ? <div className="mt-5 border-l-2 border-warning bg-amberSoft px-4 py-3 text-small text-ink" role="status">{notice}</div> : null}

      <div className="pr-motion-panels pt-5 sm:pt-8">
        <section id="markets-panel-find" role="tabpanel" aria-labelledby="markets-tab-find" hidden={activeTab !== "find"}>
          {category ? <CategoryFindPanel category={category} /> : <FindPanel plan={plan} updatePlan={updatePlan} counts={facets} onExplore={() => openTab("explore")} />}
        </section>
        <section id="markets-panel-explore" role="tabpanel" aria-labelledby="markets-tab-explore" hidden={activeTab !== "explore"}>
          <MarketplaceResearch initialData={initialData} category={category} selectedSlugs={selectedSlugs} onToggleCompare={toggleCompare} onOpenCompare={() => openTab("compare")} />
        </section>
        <section id="markets-panel-compare" role="tabpanel" aria-labelledby="markets-tab-compare" hidden={activeTab !== "compare"}>
          <ComparePanel
            rows={compareRows}
            loading={compareLoading}
            selectedSlugs={selectedSlugs}
            plan={plan}
            differencesOnly={differencesOnly}
            amountInput={comparisonAmountInput}
            amountApplied={comparisonAmountApplied}
            amountError={comparisonAmountError}
            onAmountInput={setComparisonAmountInput}
            onApplyAmount={applyComparisonAmount}
            onDifferencesOnly={setDifferencesOnly}
            onRemove={removeSelected}
            onExplore={() => openTab("explore")}
          />
        </section>
        <section id="markets-panel-verify" role="tabpanel" aria-labelledby="markets-tab-verify" hidden={activeTab !== "verify"}>
          <VerifyPanel
            products={compareRows.length ? compareRows.map((row) => row.product) : selectedProducts}
            rows={compareRows}
            category={category}
            isAuthenticated={isAuthenticated}
            authReady={authReady}
            watchItems={watchItems}
            watchLoading={watchLoading}
            watchBusySlug={watchBusySlug}
            onToggleWatch={toggleWatch}
            onExplore={() => openTab("explore")}
          />
        </section>
      </div>

      <div className="mt-10 border-t border-border pt-6">
        <NoAdviceNote />
      </div>
    </div>
  );
}

function CategoryEvidence({ category }: { category: MarketplaceCategory }) {
  return (
    <details className="border-b border-border py-3">
      <summary className="min-h-11 cursor-pointer py-3 text-small font-semibold text-ink">Evidence that changes this decision</summary>
      <div className="mt-5 grid border-y border-border sm:grid-cols-2 lg:grid-cols-4">
        {category.evidence.map((item, index) => (
          <div key={item.label} className={`border-b border-border py-5 sm:px-5 ${index % 2 === 0 ? "sm:border-r" : ""} ${index >= 2 ? "sm:border-b-0" : ""} lg:border-b-0 lg:border-r lg:last:border-r-0 lg:first:pl-0`}>
            <h3 className="text-small font-semibold text-ink">{item.label}</h3>
            <p className="mt-2 text-caption leading-5 text-ink2">{item.detail}</p>
          </div>
        ))}
      </div>
      {category.handoff ? (
        <div className="mt-5 flex flex-col gap-3 border-l-2 border-emerald pl-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-small text-ink2">{category.handoff.note}</p>
          <Link href={category.handoff.href} className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-primary">
            {category.handoff.label} <ExternalLink className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      ) : null}
    </details>
  );
}

function FindPanel({ plan, updatePlan, counts, onExplore }: { plan: PlanState; updatePlan: <K extends keyof PlanState>(key: K, value: PlanState[K]) => void; counts: Record<string, number>; onExplore: () => void }) {
  const learningOrder = [...MARKETPLACE_CATEGORIES]
    .filter((category) => category.slug !== "other-published-products")
    .map((category) => ({
      category,
      score: Number(category.signals.goals.includes(plan.goal)) + Number(category.signals.timelines.includes(plan.timeline)) + Number(category.signals.access.includes(plan.access))
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.category.title.localeCompare(b.category.title))
    .slice(0, 6);

  return (
    <div>
      <div className="border-b border-border pb-4">
        <h2 className="text-heading text-ink">Start with the job your money must do.</h2>
        <p className="mt-2 max-w-3xl text-small text-ink2">These choices change the learning order, not a product recommendation. All categories remain available.</p>
      </div>
      <div className="grid gap-4 border-b border-border py-5 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField label="Purpose" value={plan.goal} options={GOALS} onChange={(value) => updatePlan("goal", value as PlanState["goal"])} />
        <SelectField label="Amount range" value={plan.amountRange} options={AMOUNTS} onChange={(value) => updatePlan("amountRange", value as PlanState["amountRange"])} />
        <SelectField label="When you may need it" value={plan.timeline} options={TIMELINES} onChange={(value) => updatePlan("timeline", value as PlanState["timeline"])} />
        <SelectField label="Access you need" value={plan.access} options={ACCESS_OPTIONS} onChange={(value) => updatePlan("access", value as PlanState["access"])} />
      </div>

      <section aria-labelledby="learning-order-title" className="pt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 id="learning-order-title" className="text-heading text-ink">Categories to understand for this plan</h3>
            <p className="mt-2 max-w-2xl text-small text-ink2">The order reflects purpose, timing, and access only. Product quality still depends on evidence you verify.</p>
          </div>
          <button type="button" onClick={onExplore} className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-primary">Explore the full catalog <ArrowRight className="h-4 w-4" aria-hidden /></button>
        </div>
        <div className="mt-6 border-y border-border">
          {learningOrder.map(({ category }) => {
            const count = marketplaceCategoryCount(category, counts);
            return (
              <div key={category.slug} className="grid gap-3 border-b border-border py-5 last:border-b-0 md:grid-cols-[120px_minmax(0,1fr)_minmax(0,.7fr)_auto] md:items-center">
                <TopicArt subject={category.title} className="aspect-[2/1] md:aspect-square" />
                <div>
                  <Link href={`/marketplace/categories/${category.slug}`} className="inline-flex min-h-11 items-center text-subhead font-semibold text-ink hover:text-primary">{category.title}</Link>
                  <p className="mt-1 text-small text-ink2">{category.description}</p>
                </div>
                <p className="text-small text-ink2"><span className="font-semibold text-ink">Start by checking:</span> {category.evidence.slice(0, 2).map((item) => item.label).join(" and ")}</p>
                <span className="text-small tabular-nums text-ink3">{category.evidenceOnly ? "Framework" : `${count} published`}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function CategoryFindPanel({ category }: { category: MarketplaceCategory }) {
  return (
    <div>
      <div className="border-b border-border pb-7">
        <h2 className="text-heading text-ink">Frame the comparison before looking at a figure.</h2>
        <p className="mt-2 max-w-3xl text-body text-ink2">Use these questions to decide whether two {category.title.toLowerCase()} are genuinely comparable.</p>
      </div>
      <ol className="border-b border-border">
        {category.questions.map((question, index) => (
          <li key={question} className="grid gap-2 border-b border-border py-5 last:border-b-0 sm:grid-cols-[3rem_1fr]">
            <span className="text-small font-semibold tabular-nums text-primary">{String(index + 1).padStart(2, "0")}</span>
            <p className="text-body text-ink">{question}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ComparePanel({
  rows,
  loading,
  selectedSlugs,
  plan,
  differencesOnly,
  amountInput,
  amountApplied,
  amountError,
  onAmountInput,
  onApplyAmount,
  onDifferencesOnly,
  onRemove,
  onExplore
}: {
  rows: MarketplaceComparisonRow[];
  loading: boolean;
  selectedSlugs: string[];
  plan: PlanState;
  differencesOnly: boolean;
  amountInput: string;
  amountApplied: string;
  amountError: string;
  onAmountInput: (value: string) => void;
  onApplyAmount: () => void;
  onDifferencesOnly: (value: boolean) => void;
  onRemove: (slug: string) => void;
  onExplore: () => void;
}) {
  if (selectedSlugs.length < 2) {
    return (
      <EmptyWorkspace title="Choose at least two products." body="Use Explore to select two to four products. The comparison will keep missing and stale evidence visible." action="Explore products" onAction={onExplore} />
    );
  }

  const applicableFields = comparisonFieldsForRows(rows);
  const loansOnly = rows.length > 0 && rows.every(({ product }) => product.product_type === "loan");
  const visibleFields = differencesOnly && rows.length > 1
    ? applicableFields.filter((field) => comparisonFieldDiffers(field, rows))
    : applicableFields;
  const visibleSections = comparisonSectionsForRows(rows).map((section) => ({
    ...section,
    fields: visibleFields.filter((field) => field.section === section.key)
  })).filter((section) => section.fields.length > 0);

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-heading text-ink">Compare evidence against your plan.</h2>
          <p className="mt-2 max-w-3xl text-body text-ink2">{planSummary(plan)}</p>
        </div>
        <label className="flex min-h-11 items-center gap-3 text-small font-medium text-ink">
          <input type="checkbox" checked={differencesOnly} onChange={(event) => onDifferencesOnly(event.target.checked)} className="h-4 w-4 accent-primary" /> Show differences only
        </label>
      </div>

      {!loansOnly ? <div className="border-b border-border py-6">
        <ComparisonAmountControl
          value={amountInput}
          appliedValue={amountApplied}
          error={amountError}
          onChange={onAmountInput}
          onApply={onApplyAmount}
        />
      </div> : <p className="border-b border-border py-5 text-small text-ink2">Borrowing costs need a personalised lender quote. No return or repayment estimate is calculated from these incomplete terms.</p>}

      {loading ? <p className="py-10 text-small text-ink2" role="status">Loading comparison evidence...</p> : rows.length < 2 ? (
        <p className="border-b border-border py-10 text-small text-warning" role="alert">The selected products could not be loaded together. Remove one or try again when the catalog API is available.</p>
      ) : (
        <><MobileEvidenceComparison rows={rows} fields={visibleFields} onRemove={onRemove} />
        <div className="hidden overflow-x-auto md:block" aria-label="Product evidence comparison">
          <table className="w-full min-w-[860px] border-collapse text-left text-small">
            <thead>
              <tr className="border-b border-border">
                <th className="w-52 px-4 py-5 text-caption font-medium text-ink3">Evidence field</th>
                {rows.map((row) => (
                  <th key={row.product.slug} className="min-w-52 px-4 py-5 align-top">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link href={`/marketplace/products/${row.product.slug}`} className="font-semibold text-ink hover:text-primary">{row.product.name}</Link>
                        <p className="mt-1 text-caption font-normal text-ink2">{row.product.provider_name ?? "Provider not published"}</p>
                      </div>
                      <button type="button" onClick={() => onRemove(row.product.slug)} className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-control text-ink2 hover:bg-surfaceSubtle hover:text-ink" aria-label={`Remove ${row.product.name} from comparison`}><X className="h-4 w-4" aria-hidden /></button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            {visibleSections.map((section) => (
              <tbody key={section.key}>
                <tr className="border-b border-border bg-stageCompareSoft/35">
                  <th colSpan={rows.length + 1} className="px-4 py-3 text-left">
                    <span className="text-caption font-semibold uppercase text-stageCompare">{section.label}</span>
                    <span className="ml-3 text-caption font-normal normal-case text-ink3">{section.description}</span>
                  </th>
                </tr>
                {section.fields.map((field) => (
                  <tr key={field.key} className="border-b border-border align-top">
                    <th className="px-4 py-5 font-semibold text-ink">
                      {field.label}
                      <p className="mt-1 text-caption font-normal leading-5 text-ink3">{field.why}</p>
                    </th>
                    {rows.map((row) => {
                      const value = field.get(row);
                      return (
                        <td key={row.product.slug} className={`px-4 py-5 leading-6 ${isMissingComparisonValue(value) ? "font-semibold text-warning" : "text-ink2"}`}>
                          {value}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div></>
      )}

      <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-small text-ink2">No winner is calculated. Continue only after the missing facts have a source.</p>
        <div className="flex flex-wrap gap-4">
          <Link href={`/marketplace/compare?slugs=${selectedSlugs.join(",")}&amount=${encodeURIComponent(amountApplied)}`} className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-primary">Open full comparison <ExternalLink className="h-4 w-4" aria-hidden /></Link>
          {!rows.some(({ product }) => product.product_type === "loan") ? <Link href="/simulate#compare" className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-primary">Use in Simulate <ArrowRight className="h-4 w-4" aria-hidden /></Link> : null}
        </div>
      </div>
    </div>
  );
}

function VerifyPanel({ products, rows, category, isAuthenticated, authReady, watchItems, watchLoading, watchBusySlug, onToggleWatch, onExplore }: { products: MarketplaceProduct[]; rows: MarketplaceComparisonRow[]; category?: MarketplaceCategory; isAuthenticated: boolean; authReady: boolean; watchItems: WatchItem[]; watchLoading: boolean; watchBusySlug: string; onToggleWatch: (product: MarketplaceProduct) => void; onExplore: () => void }) {
  if (!products.length) return <EmptyWorkspace title="Your verification queue is empty." body="Select products in Explore, then return here to resolve stale sources and missing terms." action="Explore products" onAction={onExplore} />;

  const rowQuestions = rows.flatMap((row) => row.questions_to_ask ?? []);
  const categoryQuestions = category?.questions ?? products.flatMap((product) => marketplaceCategoryForType(product.product_type)?.questions ?? []);
  const questions = Array.from(new Set([...rowQuestions, ...categoryQuestions])).slice(0, 8);

  return (
    <div>
      <div className="border-b border-border pb-7">
        <h2 className="text-heading text-ink">Resolve the evidence before you continue.</h2>
        <p className="mt-2 max-w-3xl text-body text-ink2">A missing figure is not zero, and a provider-reported claim is not independent verification. Keep both visible in your decision record.</p>
      </div>

      <div className="border-b border-border">
        {products.map((product) => {
          const missing = missingComparisonEvidence(rows.find((row) => row.product.slug === product.slug) ?? { product });
          const watched = watchItems.some((item) => String(item.product.slug) === product.slug);
          return (
            <div key={product.slug} className="grid gap-5 border-b border-border py-6 last:border-b-0 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.9fr)_auto] lg:items-center">
              <div>
                <Link href={`/marketplace/products/${product.slug}`} className="text-subhead font-semibold text-ink hover:text-primary">{product.name}</Link>
                <p className="mt-1 text-small text-ink2">{product.provider_name ?? "Provider not published"} | {product.category_name ?? humanize(product.product_type)}</p>
              </div>
              <div className="text-small text-ink2">
                <p><span className="font-semibold text-ink">{product.product_type === "loan" ? "Terms reviewed:" : "Source date:"}</span> {productDate(product) ?? "Not published"}</p>
                <p className="mt-1"><span className="font-semibold text-ink">Source category:</span> {humanize(product.current_rate?.confidence ?? product.source_confidence)}</p>
                <p className="mt-1"><span className="font-semibold text-ink">Source freshness:</span> {humanize(product.freshness_status)}</p>
                <p className={`mt-1 font-semibold ${missing.length ? "text-warning" : "text-ink"}`}>{missing.length ? `${missing.length} missing ${missing.length === 1 ? "field" : "fields"}` : "Displayed fields supplied; not independently verified"}</p>
                {missing.length ? <p className="mt-1 text-caption text-warning">{missing.join(", ")}</p> : null}
                <p className="mt-2 text-caption">Your checks: not recorded here. Source freshness does not confirm suitability or authenticity.</p>
              </div>
              <div className="flex flex-wrap gap-2 lg:justify-end">
                <Link href={`/marketplace/products/${product.slug}`} className="inline-flex min-h-11 items-center rounded-control border border-border px-3 text-small font-semibold text-ink hover:border-borderStrong">Review details</Link>
                {authReady && isAuthenticated ? (
                  <button type="button" onClick={() => onToggleWatch(product)} disabled={watchLoading || watchBusySlug === product.slug} className={`inline-flex min-h-11 items-center gap-2 rounded-control border px-3 text-small font-semibold disabled:opacity-50 ${watched ? "border-primary bg-primarySoft text-primary" : "border-border text-ink hover:border-borderStrong"}`}>
                    {watched ? <Check className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}{watched ? "Watching" : "Watch"}
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <section aria-labelledby="questions-title" className="border-b border-border py-8">
        <div className="flex items-center gap-3">
          <FileQuestion className="h-5 w-5 text-ink3" aria-hidden />
          <h3 id="questions-title" className="text-subhead font-semibold text-ink">Questions to resolve with documents</h3>
        </div>
        <ol className="mt-5 grid gap-x-8 gap-y-4 md:grid-cols-2">
          {questions.map((question, index) => <li key={question} className="flex gap-3 text-small leading-6 text-ink2"><span className="font-semibold tabular-nums text-primary">{String(index + 1).padStart(2, "0")}</span><span>{question}</span></li>)}
        </ol>
      </section>

      <div className="grid gap-6 py-8 md:grid-cols-3">
        <div className="border-l-2 border-borderStrong pl-4">
          <h3 className="text-small font-semibold text-ink">Keep watching</h3>
          <p className="mt-2 text-caption leading-5 text-ink2">{authReady && isAuthenticated ? `${watchItems.length} products are in your private watchlist.` : "Sign in before saving a private watchlist."}</p>
          <Link href="/marketplace/watchlist" className="mt-3 inline-flex min-h-11 items-center gap-2 text-small font-semibold text-primary">Open watchlist <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        <div className="border-l-2 border-borderStrong pl-4">
          <h3 className="text-small font-semibold text-ink">Record your reasoning</h3>
          <p className="mt-2 text-caption leading-5 text-ink2">Keep your purpose, assumptions, unresolved facts, and pause rule together.</p>
          <Link href="/marketplace/brief" className="mt-3 inline-flex min-h-11 items-center gap-2 text-small font-semibold text-primary">Open money brief <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        {!products.some((product) => product.product_type === "loan") ? <div className="border-l-2 border-emerald pl-4">
          <h3 className="text-small font-semibold text-ink">Continue to a what-if</h3>
          <p className="mt-2 text-caption leading-5 text-ink2">Your plan and selected products are ready in the simulator session.</p>
          <Link href="/simulate#compare" className="mt-3 inline-flex min-h-11 items-center gap-2 text-small font-semibold text-primary">Open Simulate <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div> : <div className="border-l-2 border-borderStrong pl-4">
          <h3 className="text-small font-semibold text-ink">Confirm the borrowing cost</h3>
          <p className="mt-2 text-caption leading-5 text-ink2">Ask the lender for a dated quote showing net cash received, APR, all charges and total repayment. PesaRoute does not accept loan applications.</p>
        </div>}
      </div>
      <EvidenceWalkthrough />
    </div>
  );
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: readonly { value: string; label: string }[]; onChange: (value: string) => void }) {
  return (
    <label className="text-small font-semibold text-ink">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 min-h-11 w-full rounded-control border border-border bg-surface px-3 font-normal text-ink outline-none focus:border-primary">
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function EmptyWorkspace({ title, body, action, onAction }: { title: string; body: string; action: string; onAction: () => void }) {
  return (
    <div className="border-y border-border py-14 text-center">
      <Scale className="mx-auto h-7 w-7 text-ink3" aria-hidden />
      <h2 className="mt-4 text-heading text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-small leading-6 text-ink2">{body}</p>
      <button type="button" onClick={onAction} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-control bg-primary px-4 text-small font-semibold text-white hover:bg-primaryStrong">{action} <ArrowRight className="h-4 w-4" aria-hidden /></button>
    </div>
  );
}
