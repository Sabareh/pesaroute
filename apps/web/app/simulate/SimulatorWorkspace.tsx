"use client";

import MotionTrack from "../components/MotionTrack";

import {
  ArrowRight,
  Calculator,
  Check,
  ClipboardList,
  Clock3,
  Edit3,
  FileQuestion,
  History,
  LockKeyhole,
  Scale,
  Search,
  ShieldCheck,
  Trash2
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type KeyboardEvent } from "react";

import { SignInModal } from "../learn/ui";
import { listVirtualPortfolios, type VirtualPortfolio } from "../lib/api";
import { useAuth } from "../lib/auth";
import type { InvestmentProduct } from "../lib/types";
import { CalculatorHub, type SavedScenario } from "./CalculatorHub";
import { CompareTray, CompareWorkspace, ResearchBrowser } from "./SimulateBrowser";
import TopicArt from "../components/TopicArt";
import ColorRibbon from "../components/ColorRibbon";

type WorkspaceTab = "plan" | "simulate" | "research" | "compare" | "review";

type PlanState = {
  goal: "emergency_buffer" | "near_term_goal" | "steady_growth" | "group_goal" | "income";
  amountMode: "range" | "private";
  amountRange: "under_20k" | "20k_100k" | "100k_500k" | "over_500k";
  timeline: "under_3_months" | "3_to_12_months" | "1_to_3_years" | "over_3_years";
  access: "anytime" | "within_a_week" | "at_maturity" | "not_sure";
  emergencyContext: "separate_buffer" | "building_buffer" | "using_same_money" | "not_sure";
};

type StoredWorkspace = {
  plan?: Partial<PlanState>;
  compareIds?: number[];
  scenarios?: SavedScenario[];
};

const WORKSPACE_KEY = "pesaroute_simulator_workspace_v1";
const CALCULATOR_KEY = "pesaroute_simulator_calculator_v2";

const DEFAULT_PLAN: PlanState = {
  goal: "near_term_goal",
  amountMode: "range",
  amountRange: "20k_100k",
  timeline: "3_to_12_months",
  access: "within_a_week",
  emergencyContext: "building_buffer"
};

const TABS = [
  { id: "plan", label: "Plan", Icon: ClipboardList },
  { id: "simulate", label: "Simulate", Icon: Calculator },
  { id: "research", label: "Research", Icon: Search },
  { id: "compare", label: "Compare", Icon: Scale },
  { id: "review", label: "Review", Icon: History }
] as const;

const TAB_TONES: Record<WorkspaceTab, { active: string; inactive: string; indicator: string; context: string; panel: string }> = {
  plan: {
    active: "bg-stagePlanSoft text-stagePlan",
    inactive: "text-ink2 hover:bg-stagePlanSoft/70 hover:text-stagePlan",
    indicator: "bg-stagePlan",
    context: "bg-stagePlanSoft/65",
    panel: "bg-stagePlanSoft/20"
  },
  simulate: {
    active: "bg-stageSimulateSoft text-stageSimulate",
    inactive: "text-ink2 hover:bg-stageSimulateSoft/70 hover:text-stageSimulate",
    indicator: "bg-stageSimulate",
    context: "bg-stageSimulateSoft/65",
    panel: "bg-stageSimulateSoft/20"
  },
  research: {
    active: "bg-stageResearchSoft text-stageResearch",
    inactive: "text-ink2 hover:bg-stageResearchSoft/70 hover:text-stageResearch",
    indicator: "bg-stageResearch",
    context: "bg-stageResearchSoft/65",
    panel: "bg-stageResearchSoft/20"
  },
  compare: {
    active: "bg-stageCompareSoft text-stageCompare",
    inactive: "text-ink2 hover:bg-stageCompareSoft/70 hover:text-stageCompare",
    indicator: "bg-stageCompare",
    context: "bg-stageCompareSoft/65",
    panel: "bg-stageCompareSoft/20"
  },
  review: {
    active: "bg-stageReviewSoft text-stageReview",
    inactive: "text-ink2 hover:bg-stageReviewSoft/70 hover:text-stageReview",
    indicator: "bg-stageReview",
    context: "bg-stageReviewSoft/75",
    panel: "bg-stageReviewSoft/25"
  }
};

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

const EMERGENCY_OPTIONS = [
  { value: "separate_buffer", label: "I have a separate emergency buffer" },
  { value: "building_buffer", label: "I am still building my buffer" },
  { value: "using_same_money", label: "This is also my emergency money" },
  { value: "not_sure", label: "I have not decided" }
] as const;

function optionLabel<T extends readonly { value: string; label: string }[]>(options: T, value: string) {
  return options.find((option) => option.value === value)?.label ?? value;
}

function isWorkspaceTab(value: string): value is WorkspaceTab {
  return TABS.some((tab) => tab.id === value);
}

function planSummary(plan: PlanState) {
  const amount = plan.amountMode === "private" ? "Amount kept private" : optionLabel(AMOUNTS, plan.amountRange);
  return `${optionLabel(GOALS, plan.goal)} | ${amount} | ${optionLabel(TIMELINES, plan.timeline)} | ${optionLabel(ACCESS_OPTIONS, plan.access)}`;
}

function routeProfile(plan: PlanState) {
  const access = plan.access === "anytime"
    ? "Immediate access is a hard constraint. Check withdrawal timing before the headline rate."
    : plan.access === "within_a_week"
      ? "A short withdrawal window may fit, but confirm cut-off times, weekends, and charges."
      : plan.access === "at_maturity"
        ? "You can inspect fixed-term routes, but the maturity date still needs to match your goal."
        : "Treat access as unresolved and compare the slowest realistic withdrawal time.";

  const resilience = plan.emergencyContext === "using_same_money"
    ? "Protect access first because this money may also need to absorb an emergency."
    : plan.emergencyContext === "building_buffer"
      ? "Keep building resilience while you test what portion can tolerate delay or loss."
      : plan.emergencyContext === "separate_buffer"
        ? "A separate buffer gives you room to assess timeline and product risk independently."
        : "Clarify your emergency plan before accepting a long lock-up or volatile outcome.";

  const evidence = plan.timeline === "under_3_months" || plan.timeline === "3_to_12_months"
    ? "Prioritise current access terms, net fees, and evidence dates."
    : "Compare downside, concentration, fees, and whether the provider remains verifiable over time.";

  return { access, resilience, evidence };
}

function formatSavedAt(value: string) {
  try {
    return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
  } catch {
    return "This session";
  }
}

export function SimulatorWorkspace({
  products,
  dataAvailable
}: {
  products: InvestmentProduct[];
  dataAvailable: boolean;
}) {
  const { token, isAuthenticated, ready: authReady } = useAuth();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("plan");
  const [plan, setPlan] = useState<PlanState>(DEFAULT_PLAN);
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [unavailableSlugs, setUnavailableSlugs] = useState<string[]>([]);
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [restored, setRestored] = useState(false);
  const [notice, setNotice] = useState("");
  const [signInOpen, setSignInOpen] = useState(false);
  const [calculatorKey, setCalculatorKey] = useState(0);
  const [portfolios, setPortfolios] = useState<VirtualPortfolio[]>([]);
  const [portfolioState, setPortfolioState] = useState<"idle" | "loading" | "loaded" | "error">("idle");

  useEffect(() => {
    const syncTab = () => {
      const hash = window.location.hash.slice(1);
      if (hash === "product-browser") {
        setActiveTab("research");
      } else if (isWorkspaceTab(hash)) {
        setActiveTab(hash);
      } else {
        setActiveTab("plan");
      }
    };

    syncTab();
    window.addEventListener("hashchange", syncTab);
    try {
      const stored = sessionStorage.getItem(WORKSPACE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as StoredWorkspace & { compareSlugs?: string[] };
        if (parsed.plan) setPlan({ ...DEFAULT_PLAN, ...parsed.plan });
        if (Array.isArray(parsed.compareSlugs)) {
          const slugs = parsed.compareSlugs.filter((slug) => typeof slug === "string").slice(0, 4);
          setCompareIds(slugs.flatMap((slug) => products.filter((product) => product.slug === slug).map((product) => product.id)));
          setUnavailableSlugs(slugs.filter((slug) => !products.some((product) => product.slug === slug)));
        } else if (Array.isArray(parsed.compareIds)) setCompareIds(parsed.compareIds.slice(0, 4));
        if (Array.isArray(parsed.scenarios)) setScenarios(parsed.scenarios.slice(0, 8));
      }
    } catch {
      // The workspace remains usable when browser storage is unavailable.
    }
    setRestored(true);

    return () => window.removeEventListener("hashchange", syncTab);
  }, [products]);

  useEffect(() => {
    if (!restored) return;
    try {
      const compareSlugs = [...compareIds.flatMap((id) => products.filter((product) => product.id === id).map((product) => product.slug)), ...unavailableSlugs];
      sessionStorage.setItem(WORKSPACE_KEY, JSON.stringify({ plan, compareIds, compareSlugs, scenarios }));
    } catch {
      // Session persistence is optional.
    }
  }, [compareIds, plan, products, restored, scenarios, unavailableSlugs]);

  useEffect(() => {
    if (!authReady || !token) {
      setPortfolios([]);
      setPortfolioState("idle");
      return;
    }

    let cancelled = false;
    setPortfolioState("loading");
    listVirtualPortfolios(token)
      .then((items) => {
        if (cancelled) return;
        setPortfolios(items);
        setPortfolioState("loaded");
      })
      .catch(() => {
        if (cancelled) return;
        setPortfolioState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, token]);

  const summary = useMemo(() => planSummary(plan), [plan]);

  function openTab(tab: WorkspaceTab) {
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) window.location.hash = tab;
    window.requestAnimationFrame(() => {
      document.getElementById("simulator-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let target = index;
    if (event.key === "ArrowRight") target = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") target = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = TABS.length - 1;
    else return;
    event.preventDefault();
    const next = TABS[target].id;
    openTab(next);
    document.getElementById(`simulator-tab-${next}`)?.focus();
  }

  function toggleCompare(id: number) {
    setCompareIds((current) => {
      if (current.includes(id)) return current.filter((productId) => productId !== id);
      if (current.length + unavailableSlugs.length >= 4) {
        setNotice("You can compare up to four routes at a time. Remove one before adding another.");
        window.setTimeout(() => setNotice(""), 4500);
        return current;
      }
      setNotice("");
      return [...current, id];
    });
  }

  function keepScenario(scenario: SavedScenario) {
    setScenarios((current) => [scenario, ...current].slice(0, 8));
    setNotice(`${scenario.title} was kept in this browser session.`);
    window.setTimeout(() => setNotice(""), 3500);
  }

  function clearSession() {
    setPlan(DEFAULT_PLAN);
    setCompareIds([]);
    setUnavailableSlugs([]);
    setScenarios([]);
    setCalculatorKey((current) => current + 1);
    try {
      sessionStorage.removeItem(WORKSPACE_KEY);
      sessionStorage.removeItem(CALCULATOR_KEY);
    } catch {
      // Clearing local state still works when browser storage is unavailable.
    }
    setNotice("This simulator session was cleared.");
  }

  return (
    <div id="simulator-workspace" data-session-ready={restored} className="scroll-mt-20">
      <header className="border-b border-border">
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_180px] sm:items-center">
          <div>
            <h1 className="pr-page-title max-w-3xl">Test your investment route before money moves.</h1>
            <p className="mt-3 hidden max-w-2xl text-body text-ink2 sm:block">
              Set your constraints, test the numbers, inspect Kenyan product evidence, and leave with questions you can verify.
            </p>
            <p className="mt-3 text-caption text-ink2">Educational scenarios. No deposits, orders, or guaranteed outcomes.</p>
          </div>
          <TopicArt subject="portfolio allocation" className="hidden aspect-[4/3] sm:block" />
        </div>
        <ColorRibbon variant="accent" tone="warm" />
      </header>

      <div className="sticky top-16 z-30 border-x border-b border-border bg-surface/95 backdrop-blur">
        <div>
          <MotionTrack value={activeTab}><div className="grid grid-cols-5" role="tablist" aria-label="Investment decision simulator">
            {TABS.map(({ id, label, Icon }, index) => {
              const active = activeTab === id;
              const tone = TAB_TONES[id];
              return (
                <button
                  key={id}
                  id={`simulator-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`simulator-panel-${id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => openTab(id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`relative inline-flex min-h-14 min-w-0 items-center justify-center gap-2 border-r border-border px-1 text-[12px] font-semibold transition-colors sm:px-3 sm:text-small focus-visible:outline-2 focus-visible:outline-current focus-visible:outline-offset-[-3px] ${active ? tone.active : tone.inactive}`}
                >
                  <Icon className="hidden h-4 w-4 sm:block" aria-hidden />
                  {label}
                </button>
              );
            })}
          </div></MotionTrack>
        </div>
      </div>

      <PlanContext plan={plan} activeTab={activeTab} onEdit={() => openTab("plan")} />
      {unavailableSlugs.length ? <p className="border border-border p-4 text-small text-warning">{unavailableSlugs.length} shortlisted products are not available in this simulator catalog. Your selections are preserved. <Link href="/marketplace#compare" className="underline">Review them in Markets</Link>.</p> : null}

      {notice ? (
        <div className="border-x border-b border-primary/25 bg-primarySoft px-5 py-3 text-small font-medium text-primaryText sm:px-8" role="status">
          {notice}
        </div>
      ) : null}

      <main className="pr-motion-panels min-h-[560px] border-b border-border py-5 sm:py-8">
        <div id="simulator-panel-plan" role="tabpanel" aria-labelledby="simulator-tab-plan" hidden={activeTab !== "plan"}>
          <PlanPanel plan={plan} onChange={setPlan} onContinue={() => openTab("simulate")} />
        </div>

        <div id="simulator-panel-simulate" role="tabpanel" aria-labelledby="simulator-tab-simulate" hidden={activeTab !== "simulate"}>
          <CalculatorHub key={calculatorKey} onKeepScenario={keepScenario} planSummary={summary} />
        </div>

        <div id="simulator-panel-research" role="tabpanel" aria-labelledby="simulator-tab-research" hidden={activeTab !== "research"}>
          <div className={compareIds.length ? "pb-24" : undefined}>
            {!dataAvailable ? <DataUnavailable /> : null}
            <ResearchBrowser products={products} compareIds={compareIds} onToggleCompare={toggleCompare} onOpenCompare={() => openTab("compare")} />
          </div>
        </div>

        <div id="simulator-panel-compare" role="tabpanel" aria-labelledby="simulator-tab-compare" hidden={activeTab !== "compare"}>
          <CompareWorkspace
            products={products}
            compareIds={compareIds}
            onRemove={toggleCompare}
            onClear={() => setCompareIds([])}
            onResearch={() => openTab("research")}
            onReview={() => openTab("review")}
          />
        </div>

        <div id="simulator-panel-review" role="tabpanel" aria-labelledby="simulator-tab-review" hidden={activeTab !== "review"}>
          <ReviewPanel
            plan={plan}
            products={products}
            compareIds={compareIds}
            scenarios={scenarios}
            isAuthenticated={isAuthenticated}
            authReady={authReady}
            portfolios={portfolios}
            portfolioState={portfolioState}
            onSignIn={() => setSignInOpen(true)}
            onClear={clearSession}
            onPlan={() => openTab("plan")}
            onResearch={() => openTab("research")}
          />
        </div>
      </main>

      {activeTab === "research" ? <CompareTray products={products} compareIds={compareIds} onClear={() => setCompareIds([])} onOpenCompare={() => openTab("compare")} /> : null}
      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
    </div>
  );
}

function PlanContext({ plan, activeTab, onEdit }: { plan: PlanState; activeTab: WorkspaceTab; onEdit: () => void }) {
  const amount = plan.amountMode === "private" ? "Private" : optionLabel(AMOUNTS, plan.amountRange);
  const items = [
    ["Purpose", optionLabel(GOALS, plan.goal)],
    ["Amount", amount],
    ["Timeline", optionLabel(TIMELINES, plan.timeline)],
    ["Access", optionLabel(ACCESS_OPTIONS, plan.access)]
  ];

  return (
    <details className={`border-b border-border ${TAB_TONES[activeTab].context}`}>
      <summary className="min-h-11 cursor-pointer px-4 py-3 text-small text-ink">Your plan: <span className="font-semibold">{amount}</span><span className="ml-2 text-caption text-ink2">View constraints</span></summary>
    <div className="grid grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1.1fr_auto]">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0 border-b border-border px-5 py-3 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r">
          <p className="text-caption text-ink3">{label}</p>
          <p className="mt-0.5 break-words text-small font-semibold text-ink">{value}</p>
        </div>
      ))}
      <div className="flex items-center px-3 py-2 sm:col-span-2 lg:col-span-1">
        <button type="button" onClick={onEdit} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md px-4 text-small font-semibold text-stagePlan hover:bg-stagePlanSoft lg:w-auto">
          <Edit3 className="h-4 w-4" aria-hidden />
          Edit plan
        </button>
      </div>
    </div>
    </details>
  );
}

function PlanPanel({
  plan,
  onChange,
  onContinue
}: {
  plan: PlanState;
  onChange: (plan: PlanState) => void;
  onContinue: () => void;
}) {
  const profile = routeProfile(plan);

  return (
    <section aria-labelledby="plan-panel-title">
      <div className="border-b border-border pb-6">
        <h2 id="plan-panel-title" className="text-heading text-ink">Define what your money needs to do.</h2>
        <p className="mt-2 max-w-3xl text-body text-ink2">
          These constraints shape what you test and what evidence you should question. They do not produce a product recommendation.
        </p>
      </div>

      <div className="mt-6 overflow-hidden border border-border lg:grid lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="divide-y divide-border">
          <PlanSelect
            id="plan-goal"
            label="What job should this money do?"
            hint="Choose the closest purpose. You can revise it later."
            value={plan.goal}
            options={GOALS}
            onChange={(value) => onChange({ ...plan, goal: value as PlanState["goal"] })}
          />

          <div className="p-5 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(220px,0.8fr)] sm:items-center sm:gap-8 sm:p-6">
            <div>
              <p className="text-small font-semibold text-ink">How much are you planning around?</p>
              <p className="mt-1 text-caption text-ink3">Use a range or keep the amount private.</p>
            </div>
            <div className="mt-4 sm:mt-0">
              <div className="grid grid-cols-2 gap-1 rounded-md border border-border bg-surfaceSubtle p-1" role="group" aria-label="Amount privacy">
                <button type="button" aria-pressed={plan.amountMode === "range"} onClick={() => onChange({ ...plan, amountMode: "range" })} className={`min-h-11 rounded-md px-3 text-small font-semibold ${plan.amountMode === "range" ? "bg-stagePlanSoft text-stagePlan" : "text-ink2"}`}>
                  Use a range
                </button>
                <button type="button" aria-pressed={plan.amountMode === "private"} onClick={() => onChange({ ...plan, amountMode: "private" })} className={`min-h-11 rounded-md px-3 text-small font-semibold ${plan.amountMode === "private" ? "bg-stagePlanSoft text-stagePlan" : "text-ink2"}`}>
                  Keep private
                </button>
              </div>
              {plan.amountMode === "range" ? (
                <select
                  aria-label="Planning amount range"
                  value={plan.amountRange}
                  onChange={(event) => onChange({ ...plan, amountRange: event.target.value as PlanState["amountRange"] })}
                  className="mt-2 min-h-11 w-full rounded-md border border-border bg-surface px-3 text-small text-ink outline-none focus:border-stagePlan"
                >
                  {AMOUNTS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              ) : (
                <p className="mt-2 min-h-11 rounded-md border border-stagePlan/25 bg-stagePlanSoft/70 px-3 py-2 text-caption text-ink2">No amount is sent or saved to an account.</p>
              )}
            </div>
          </div>

          <PlanSelect
            id="plan-timeline"
            label="When might you need the money?"
            hint="Use the earliest realistic date, not the ideal one."
            value={plan.timeline}
            options={TIMELINES}
            onChange={(value) => onChange({ ...plan, timeline: value as PlanState["timeline"] })}
          />
          <PlanSelect
            id="plan-access"
            label="How quickly must you be able to access it?"
            hint="Withdrawal processing and maturity are different constraints."
            value={plan.access}
            options={ACCESS_OPTIONS}
            onChange={(value) => onChange({ ...plan, access: value as PlanState["access"] })}
          />
          <PlanSelect
            id="plan-emergency"
            label="What protects you if an emergency happens?"
            hint="This determines how much delay or loss you can realistically tolerate."
            value={plan.emergencyContext}
            options={EMERGENCY_OPTIONS}
            onChange={(value) => onChange({ ...plan, emergencyContext: value as PlanState["emergencyContext"] })}
          />
        </div>

        <aside className="border-t border-border bg-stagePlanSoft/65 p-5 sm:p-6 lg:border-l lg:border-t-0" aria-labelledby="planning-lens-title">
          <div className="flex h-11 w-11 items-center justify-center rounded-md border border-stagePlan/25 bg-surface text-stagePlan" aria-hidden>
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 id="planning-lens-title" className="mt-5 text-subhead text-ink">Your planning lens</h3>
          <dl className="mt-5 divide-y divide-border border-y border-border">
            <div className="py-4"><dt className="text-caption text-ink3">Access</dt><dd className="mt-1 text-small text-ink2">{profile.access}</dd></div>
            <div className="py-4"><dt className="text-caption text-ink3">Resilience</dt><dd className="mt-1 text-small text-ink2">{profile.resilience}</dd></div>
            <div className="py-4"><dt className="text-caption text-ink3">Evidence</dt><dd className="mt-1 text-small text-ink2">{profile.evidence}</dd></div>
          </dl>
          <button type="button" onClick={onContinue} className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-5 text-small font-semibold text-white hover:bg-primaryStrong">
            Use this plan
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </aside>
      </div>
    </section>
  );
}

function PlanSelect({
  id,
  label,
  hint,
  value,
  options,
  onChange
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="p-5 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(220px,0.8fr)] sm:items-center sm:gap-8 sm:p-6">
      <label htmlFor={id}>
        <span className="block text-small font-semibold text-ink">{label}</span>
        <span className="mt-1 block text-caption text-ink3">{hint}</span>
      </label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className="mt-4 min-h-11 w-full rounded-md border border-border bg-surface px-3 text-small text-ink outline-none focus:border-stagePlan sm:mt-0">
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
}

function DataUnavailable() {
  return (
    <div className="mb-6 flex flex-col gap-4 border border-warning/35 bg-amberSoft/65 p-5 sm:flex-row sm:items-center sm:justify-between" role="status">
      <div>
        <p className="text-small font-semibold text-ink">Product evidence is unavailable right now.</p>
        <p className="mt-1 text-caption text-ink2">Calculators still work. PesaRoute will not substitute invented rates or provider details.</p>
      </div>
      <Link href="/product-passports" className="inline-flex min-h-11 flex-none items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-small font-semibold text-ink hover:bg-surfaceSubtle">
        Product passports
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}

function ReviewPanel({
  plan,
  products,
  compareIds,
  scenarios,
  isAuthenticated,
  authReady,
  portfolios,
  portfolioState,
  onSignIn,
  onClear,
  onPlan,
  onResearch
}: {
  plan: PlanState;
  products: InvestmentProduct[];
  compareIds: number[];
  scenarios: SavedScenario[];
  isAuthenticated: boolean;
  authReady: boolean;
  portfolios: VirtualPortfolio[];
  portfolioState: "idle" | "loading" | "loaded" | "error";
  onSignIn: () => void;
  onClear: () => void;
  onPlan: () => void;
  onResearch: () => void;
}) {
  const selected = products.filter((product) => compareIds.includes(product.id));
  const questions = [...new Set(selected.flatMap((product) => product.questions_to_ask ?? []))].slice(0, 6);

  return (
    <section aria-labelledby="review-panel-title">
      <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="review-panel-title" className="text-heading text-ink">Review the decision you can explain.</h2>
          <p className="mt-2 max-w-3xl text-body text-ink2">Check your constraints, retained calculations, shortlist evidence, and unanswered questions before you act elsewhere.</p>
        </div>
        <button type="button" onClick={onClear} className="inline-flex min-h-11 flex-none items-center justify-center gap-2 rounded-md border border-border px-4 text-small font-semibold text-ink2 hover:bg-surfaceSubtle hover:text-danger">
          <Trash2 className="h-4 w-4" aria-hidden />
          Clear session
        </button>
      </div>

      <dl className="grid border-b border-border sm:grid-cols-3">
        <div className="border-b border-border py-5 sm:border-b-0 sm:border-r sm:px-5 sm:first:pl-0">
          <dt className="flex items-center gap-2 text-caption text-ink3"><ClipboardList className="h-4 w-4 text-stagePlan" aria-hidden /> Plan</dt>
          <dd className="mt-2 text-small font-semibold text-ink">Ready to revise</dd>
        </div>
        <div className="border-b border-border py-5 sm:border-b-0 sm:border-r sm:px-5">
          <dt className="flex items-center gap-2 text-caption text-ink3"><Calculator className="h-4 w-4 text-stageSimulate" aria-hidden /> Kept scenarios</dt>
          <dd className="mt-2 text-small font-semibold tabular-nums text-ink">{scenarios.length}</dd>
        </div>
        <div className="py-5 sm:px-5">
          <dt className="flex items-center gap-2 text-caption text-ink3"><Scale className="h-4 w-4 text-stageCompare" aria-hidden /> Shortlisted routes</dt>
          <dd className="mt-2 text-small font-semibold tabular-nums text-ink">{selected.length}</dd>
        </div>
      </dl>

      <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
        <div className="py-7 lg:pr-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-subhead text-ink">Current browser session</h3>
              <p className="mt-1 text-small text-ink2">This working record lasts until you clear it or close the browser session.</p>
            </div>
            <LockKeyhole className="mt-1 h-5 w-5 flex-none text-stageReview" aria-hidden />
          </div>

          <div className="mt-5 divide-y divide-border border-y border-border">
            <div className="py-5">
              <div className="flex items-start justify-between gap-4">
                <div><p className="text-caption text-ink3">Plan</p><p className="mt-1 text-small font-semibold text-ink">{planSummary(plan)}</p></div>
                <button type="button" onClick={onPlan} className="min-h-11 flex-none rounded-md px-3 text-small font-semibold text-primaryText hover:bg-primarySoft">Revise</button>
              </div>
            </div>

            <div className="py-5">
              <p className="text-caption text-ink3">Calculations you kept</p>
              {scenarios.length ? (
                <ul className="mt-3 divide-y divide-border">
                  {scenarios.map((scenario) => (
                    <li key={scenario.id} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-start">
                      <div><p className="text-small font-semibold text-ink">{scenario.title}</p><p className="mt-1 text-caption text-ink2">{scenario.resultLabel}: <span className="font-semibold tabular-nums text-ink">{scenario.resultValue}</span></p></div>
                      <time className="text-caption text-ink3" dateTime={scenario.savedAt}>{formatSavedAt(scenario.savedAt)}</time>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-small text-ink2">No calculation has been kept. Return to Simulate when a result is worth reviewing.</p>
              )}
            </div>

            <div className="py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-caption text-ink3">Research shortlist</p>
                  {selected.length ? (
                    <ul className="mt-3 space-y-2">
                      {selected.map((product) => (
                        <li key={product.id} className="flex items-start justify-between gap-4 text-small">
                          <span><span className="font-semibold text-ink">{product.name}</span><span className="block text-caption text-ink3">{product.provider?.name ?? "Provider not listed"}</span></span>
                          <Link href={`/simulate/${product.slug}`} className="min-h-11 flex-none px-2 py-2 font-semibold text-primaryText">Inspect</Link>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-2 text-small text-ink2">No product is shortlisted yet.</p>}
                </div>
                {!selected.length ? <button type="button" onClick={onResearch} className="min-h-11 flex-none rounded-md px-3 text-small font-semibold text-primaryText hover:bg-primarySoft">Research</button> : null}
              </div>
            </div>
          </div>
        </div>

        <aside className="border-t border-border bg-stageReviewSoft/75 py-7 lg:border-l lg:border-t-0 lg:px-8" aria-labelledby="questions-title">
          <div className="px-5 lg:px-0">
            <FileQuestion className="h-5 w-5 text-stageReview" aria-hidden />
            <h3 id="questions-title" className="mt-4 text-subhead text-ink">Questions still worth asking</h3>
            {questions.length ? (
              <ol className="mt-4 divide-y divide-border border-y border-border">
                {questions.map((question, index) => (
                  <li key={question} className="grid grid-cols-[24px_1fr] gap-3 py-3 text-small text-ink2"><span className="font-semibold tabular-nums text-stageReview">{index + 1}</span><span>{question}</span></li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-small text-ink2">
                {selected.length
                  ? "No provider-specific questions are published for this shortlist. Confirm access timing, fees, source dates, and the latest terms directly."
                  : "Add products in Research to bring their verification questions into this review."}
              </p>
            )}
            <div className="mt-6 grid gap-2">
              <Link href="/marketplace/brief" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-small font-semibold text-white hover:bg-primaryStrong">Open shared decision record <ArrowRight className="h-4 w-4" aria-hidden /></Link>
              <Link href="/you" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-surface px-4 text-small font-semibold text-ink hover:bg-surfaceSubtle">Open your workspace</Link>
            </div>
          </div>
        </aside>
      </div>

      <div className="flex flex-col gap-5 border-t border-border py-7 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-stageReview" aria-hidden /><h3 className="text-small font-semibold text-ink">Continue beyond this session</h3></div>
          {!authReady || portfolioState === "loading" ? (
            <p className="mt-2 text-small text-ink2">Checking your saved what-if portfolios...</p>
          ) : isAuthenticated ? (
            <p className="mt-2 text-small text-ink2">
              {portfolioState === "error" ? "Saved portfolios could not be loaded right now." : `${portfolios.length} saved what-if portfolio${portfolios.length === 1 ? "" : "s"} found in your account.`}
            </p>
          ) : (
            <p className="mt-2 text-small text-ink2">Sign in when you want account-backed learning and saved what-if portfolios. Calculator notes on this page remain session-only.</p>
          )}
        </div>
        {isAuthenticated ? (
          <Link href="/simulate/virtual-portfolio" className="inline-flex min-h-11 flex-none items-center justify-center gap-2 rounded-md border border-border px-4 text-small font-semibold text-ink hover:bg-surfaceSubtle">Open saved portfolios <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        ) : (
          <button type="button" onClick={onSignIn} className="inline-flex min-h-11 flex-none items-center justify-center gap-2 rounded-md border border-border px-4 text-small font-semibold text-ink hover:bg-surfaceSubtle">Sign in to continue <ArrowRight className="h-4 w-4" aria-hidden /></button>
        )}
      </div>

      <p className="flex items-start gap-2 border-t border-border pt-5 text-caption text-ink3"><Check className="mt-0.5 h-4 w-4 flex-none text-stageReview" aria-hidden />Educational estimates only. Verify current terms and get regulated professional guidance when your decision requires it.</p>
    </section>
  );
}
