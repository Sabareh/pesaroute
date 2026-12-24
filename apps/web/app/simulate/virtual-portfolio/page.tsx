"use client";

import { ArrowLeft, ArrowRight, BriefcaseBusiness, Circle, LoaderCircle, LockKeyhole, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell, AppleLikeNav, Input, PageShell, PremiumCard, Select, TrustBadge } from "../../components/maliprime";
import { useAuth } from "../../lib/auth";
import {
  addVirtualPosition,
  createVirtualPortfolio,
  fetchProducts,
  runVirtualPortfolio,
  type VirtualPortfolio,
  type VirtualRunResult,
  type WebRateMode
} from "../../lib/api";
import { formatKes } from "../../lib/labels";
import type { InvestmentProduct } from "../../lib/types";
import { SignInModal } from "../../learn/ui";

const RATE_MODES: { key: WebRateMode; label: string }[] = [
  { key: "neutral_scenario", label: "Neutral" },
  { key: "conservative_scenario", label: "Conservative" },
  { key: "optimistic_scenario", label: "Optimistic" },
  { key: "latest_available_rate", label: "Latest rate" }
];

export default function VirtualPortfolioPage() {
  const { token, ready, isAuthenticated } = useAuth();
  const [signInOpen, setSignInOpen] = useState(false);
  const [products, setProducts] = useState<InvestmentProduct[]>([]);
  const [portfolio, setPortfolio] = useState<VirtualPortfolio | null>(null);
  const [name, setName] = useState("My what-if plan");
  const [cash, setCash] = useState("100000");
  const [goal, setGoal] = useState("");
  const [slug, setSlug] = useState("");
  const [allocation, setAllocation] = useState("40000");
  const [rateMode, setRateMode] = useState<WebRateMode>("neutral_scenario");
  const [timeline, setTimeline] = useState("12");
  const [runResult, setRunResult] = useState<VirtualRunResult | null>(null);
  const [busyAction, setBusyAction] = useState<"create" | "add" | "run" | null>(null);
  const [productsState, setProductsState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const busy = busyAction !== null;

  useEffect(() => {
    fetchProducts({}).then(({ products, ok }) => {
      setProducts(products);
      if (products[0]) setSlug(products[0].slug);
      setProductsState(ok ? "ready" : "error");
    });
  }, []);

  async function create() {
    if (!token) return setSignInOpen(true);
    setBusyAction("create");
    setError(null);
    try {
      const created = await createVirtualPortfolio({ name, starting_virtual_cash: Number(cash || "0").toFixed(2), goal }, token);
      setPortfolio(created);
    } catch {
      setError("We could not create your what-if portfolio. Check your connection and try again.");
    } finally {
      setBusyAction(null);
    }
  }

  async function addPosition() {
    if (!token || !portfolio || !slug) return;
    setBusyAction("add");
    setError(null);
    try {
      const updated = await addVirtualPosition(
        portfolio.id,
        { product_slug: slug, virtual_amount_allocated: Number(allocation || "0").toFixed(2), rate_mode: rateMode, timeline_months: Math.max(1, Math.round(Number(timeline || "12"))) },
        token
      );
      setPortfolio(updated);
      setRunResult(null);
    } catch {
      setError("We could not add this product. Check the allocation and try again.");
    } finally {
      setBusyAction(null);
    }
  }

  async function run() {
    if (!token || !portfolio) return;
    setBusyAction("run");
    setError(null);
    try {
      setRunResult(await runVirtualPortfolio(portfolio.id, token));
    } catch {
      setError("We could not run this what-if portfolio. Check your connection and try again.");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <AppShell>
      <AppleLikeNav />
      <PageShell className="max-w-[1280px] py-6 sm:py-8">
        <Link href="/simulate#simulate" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-stageSimulate hover:text-textPrimary">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to Simulate
        </Link>
        <header className="mt-4 overflow-hidden border border-border bg-navy text-white">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_350px]">
            <div className="px-5 py-8 sm:px-8 sm:py-10">
              <h1 className="max-w-3xl text-heading text-white sm:text-title">Create a what-if portfolio.</h1>
              <p className="mt-4 max-w-2xl text-body text-white/75">
                Allocate virtual money across Kenyan products, test rate assumptions, and review the estimated mix without buying or selling anything.
              </p>
            </div>
            <div className="border-t border-white/15 px-5 py-6 sm:px-8 lg:border-l lg:border-t-0 lg:px-7 lg:py-8">
              <dl className="divide-y divide-white/15 text-small">
                <div className="pb-4">
                  <dt className="font-semibold text-white">What your plan keeps</dt>
                  <dd className="mt-1 text-white/65">Your allocations, timeline, goal, and chosen rate modes.</dd>
                </div>
                <div className="pt-4">
                  <dt className="font-semibold text-white">What stays out</dt>
                  <dd className="mt-1 text-white/65">No deposits, orders, provider accounts, or guaranteed outcomes.</dd>
                </div>
              </dl>
            </div>
          </div>
        </header>

        {!ready ? (
          <div className="mt-6 flex min-h-32 items-center gap-3 border border-border bg-surface px-5 py-6 text-small text-textSecondary" role="status">
            <LoaderCircle className="h-5 w-5 animate-spin text-stageSimulate" aria-hidden />
            Checking your saved portfolio access...
          </div>
        ) : !isAuthenticated ? (
          <section className="mt-6 overflow-hidden rounded-lg border border-border bg-surface lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]" aria-labelledby="portfolio-sign-in-title">
            <div className="p-5 sm:p-7 lg:p-8">
              <LockKeyhole className="h-6 w-6 text-stageReview" aria-hidden />
              <h2 id="portfolio-sign-in-title" className="mt-5 text-heading text-textPrimary">Save a multi-product learning plan.</h2>
              <p className="mt-3 max-w-2xl text-body text-textSecondary">
                Sign in to build a private what-if portfolio and return to it later. Single-product simulations remain open without an account.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => setSignInOpen(true)} className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primaryDark">
                  Sign in to build a portfolio
                </button>
                <Link href="/simulate#research" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-semibold text-textPrimary hover:bg-surfaceSubtle">
                  Simulate one product <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
            <aside className="border-t border-border bg-stageSimulateSoft/55 p-5 sm:p-7 lg:border-l lg:border-t-0 lg:p-8" aria-label="What a saved what-if portfolio includes">
              <BriefcaseBusiness className="h-6 w-6 text-stageSimulate" aria-hidden />
              <h3 className="mt-5 text-subhead text-textPrimary">One place for the whole scenario</h3>
              <dl className="mt-5 divide-y divide-border border-y border-border text-small">
                <div className="py-4"><dt className="font-semibold text-textPrimary">Allocate</dt><dd className="mt-1 text-textSecondary">Split virtual cash across the products you want to understand.</dd></div>
                <div className="py-4"><dt className="font-semibold text-textPrimary">Test</dt><dd className="mt-1 text-textSecondary">Choose a rate mode and timeline for each allocation.</dd></div>
                <div className="py-4"><dt className="font-semibold text-textPrimary">Review</dt><dd className="mt-1 text-textSecondary">See contributions and estimated growth together, with assumptions visible.</dd></div>
              </dl>
            </aside>
          </section>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              {!portfolio ? (
                <PremiumCard className="border-stagePlan/25 bg-stagePlanSoft/35">
                  <h2 className="text-subhead text-textPrimary">1. Start your plan</h2>
                  <p className="mt-2 text-small text-textSecondary">Name the exercise, set the virtual cash available, and keep the goal visible while you test.</p>
                  <div className="mt-5 space-y-4">
                    <Field label="Plan name" value={name} onChange={setName} />
                    <Field label="Virtual starting amount (KES)" value={cash} onChange={setCash} type="number" />
                    <Field label="Goal (optional)" value={goal} onChange={setGoal} placeholder="e.g. learn to balance liquidity and yield" />
                    <button type="button" onClick={create} disabled={busy} className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60">
                      {busyAction === "create" ? "Creating portfolio..." : "Create what-if portfolio"}
                    </button>
                  </div>
                </PremiumCard>
              ) : (
                <>
                  <PremiumCard className="border-stageResearch/25 bg-stageResearchSoft/35">
                    <h2 className="text-subhead text-textPrimary">2. Add products</h2>
                    <p className="mt-2 text-small text-textSecondary">Set the allocation, timeline, and rate assumption for each product you want to test.</p>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <label className="block sm:col-span-2">
                        <span className="text-caption font-medium text-textSecondary">Product</span>
                        <Select value={slug} onChange={(e) => setSlug(e.target.value)} disabled={productsState !== "ready" || products.length === 0} className="mt-2">
                          {products.map((p) => (
                            <option key={p.id} value={p.slug}>
                              {p.name} {p.provider?.name ? `- ${p.provider.name}` : ""}
                            </option>
                          ))}
                        </Select>
                        {productsState === "loading" ? <span className="mt-2 flex items-center gap-2 text-caption text-textTertiary"><LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden />Loading published products...</span> : null}
                        {productsState === "error" ? <span className="mt-2 block text-caption font-medium text-danger">Product evidence is unavailable right now. Try again after the catalogue reconnects.</span> : null}
                      </label>
                      <Field label="Allocation (KES)" value={allocation} onChange={setAllocation} type="number" />
                      <Field label="Timeline (months)" value={timeline} onChange={setTimeline} type="number" />
                      <label className="block sm:col-span-2">
                        <span className="text-caption font-medium text-textSecondary">Rate mode</span>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {RATE_MODES.map((mode) => (
                            <button key={mode.key} type="button" onClick={() => setRateMode(mode.key)} aria-pressed={rateMode === mode.key}
                              className={`min-h-11 rounded-full border px-3 text-xs font-semibold transition ${rateMode === mode.key ? "border-stagePlan bg-stagePlan text-white" : "border-border bg-surface text-textSecondary hover:border-stagePlan/45 hover:text-stagePlan"}`}>
                              {mode.label}
                            </button>
                          ))}
                        </div>
                      </label>
                    </div>
                    <button type="button" onClick={addPosition} disabled={busy || !slug || productsState !== "ready"} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-surface px-5 text-sm font-semibold text-textPrimary hover:bg-surfaceSubtle disabled:opacity-60">
                      {busyAction === "add" ? "Adding product..." : "Add to portfolio"}
                    </button>
                  </PremiumCard>

                  <PremiumCard className="border-stageCompare/25 bg-stageCompareSoft/25">
                    <h2 className="text-subhead text-textPrimary">3. Review your allocations</h2>
                    {portfolio.positions.length === 0 ? (
                      <div className="mt-4 border-y border-stageCompare/20 py-6 text-center">
                        <p className="text-small font-semibold text-textPrimary">No products added yet.</p>
                        <p className="mt-1 text-caption text-textSecondary">Add at least one product before running the scenario.</p>
                      </div>
                    ) : (
                      <ul className="mt-4 divide-y divide-stageCompare/20 border-y border-stageCompare/20">
                        {portfolio.positions.map((pos) => (
                          <li key={pos.id} className="flex min-h-14 flex-col justify-center gap-1 py-3 text-small sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                            <span className="font-semibold text-textPrimary">{pos.product_name}</span>
                            <span className="tabular-nums text-textSecondary sm:text-right">{formatKes("KES", pos.virtual_amount_allocated)} · {pos.rate_mode.replace(/_/g, " ")}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <button type="button" onClick={run} disabled={busy || portfolio.positions.length === 0} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-50">
                      {busyAction === "run" ? "Running simulation..." : "Run what-if simulation"}
                    </button>
                  </PremiumCard>

                  {runResult ? (
                    <PremiumCard className="border-stageSimulate/25 bg-stageSimulateSoft/55">
                      <p className="text-caption font-medium text-textSecondary">Estimated portfolio value · not guaranteed</p>
                      <p className="mt-2 text-[34px] font-semibold leading-none tabular-nums text-stageSimulate sm:text-title">{formatKes("KES", runResult.estimated_value)}</p>
                      <dl className="mt-5 grid gap-4 border-y border-stageSimulate/20 py-4 sm:grid-cols-2">
                        <div><dt className="text-caption text-textTertiary">Contributions</dt><dd className="mt-1 text-small font-semibold tabular-nums text-textPrimary">{formatKes("KES", runResult.total_contributions)}</dd></div>
                        <div><dt className="text-caption text-textTertiary">Estimated growth</dt><dd className="mt-1 text-small font-semibold tabular-nums text-stageSimulate">{formatKes("KES", runResult.estimated_growth)}</dd></div>
                      </dl>
                      <ul className="mt-4 space-y-2 text-sm text-textSecondary">
                        {runResult.rows.map((row, i) => (
                          <li key={i} className="flex gap-2"><Circle className="mt-1.5 h-2 w-2 shrink-0 fill-stageSimulate text-stageSimulate" aria-hidden />{row.product}: {row.estimated_value ? formatKes("KES", row.estimated_value) : "rate unavailable"}</li>
                        ))}
                      </ul>
                      <p className="mt-3 text-xs font-semibold text-textTertiary">{runResult.label}</p>
                    </PremiumCard>
                  ) : null}
                </>
              )}
              {error ? <p className="rounded-lg border border-danger/25 bg-dangerSoft px-4 py-3 text-sm font-medium text-danger" role="alert">{error}</p> : null}
            </div>

            <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
              <PremiumCard className="border-stageSimulate/25 bg-stageSimulateSoft/35">
                <TrustBadge tone="emerald">Learning only</TrustBadge>
                <p className="mt-3 text-sm text-textSecondary">
                  This is a learning portfolio, not real money. PesaRoute does not hold funds, execute investments,
                  or place orders. Verify rates with the provider before committing real money.
                </p>
              </PremiumCard>
              <PremiumCard className="border-stageReview/20 bg-stageReviewSoft/45">
                <ShieldCheck className="h-5 w-5 text-stageReview" aria-hidden />
                <h3 className="mt-4 text-subhead text-textPrimary">Your scenario stays explainable</h3>
                <p className="mt-2 text-small text-textSecondary">Each allocation keeps its timeline and rate mode beside the result, so you can see what produced the estimate.</p>
              </PremiumCard>
            </aside>
          </div>
        )}
      </PageShell>
      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
    </AppShell>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="text-caption font-medium text-textSecondary">{label}</span>
      <Input
        type={type}
        inputMode={type === "number" ? "decimal" : undefined}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2"
      />
    </label>
  );
}
