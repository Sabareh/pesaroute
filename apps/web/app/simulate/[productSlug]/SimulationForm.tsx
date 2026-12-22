"use client";

import { ArrowLeft, Check, CheckCircle2, Circle, CircleAlert, ExternalLink, LoaderCircle, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { TrustBadge } from "../../components/maliprime";
import { useAuth } from "../../lib/auth";
import {
  postProductSpecific,
  requestSimulationReview,
  saveSimulationToJournal,
  type ProductSpecificResult,
  type WebRateMode
} from "../../lib/api";
import { confidenceLabel, formatKes, freshnessLabel } from "../../lib/labels";
import type { InvestmentProductDetail } from "../../lib/types";
import { safeExternalUrl } from "../../lib/urls";
import { SignInModal } from "../../learn/ui";

const freshnessBadgeTone: Record<string, "emerald" | "amber" | "danger" | "muted"> = {
  fresh: "emerald",
  acceptable: "amber",
  stale: "danger",
  unknown: "muted"
};

function riskBadgeTone(risk: string): "emerald" | "amber" | "danger" | "muted" {
  if (["high", "very_high"].includes(risk)) return "danger";
  if (["moderate", "medium"].includes(risk)) return "amber";
  if (risk === "low") return "emerald";
  return "muted";
}

const RATE_MODES: { key: WebRateMode; label: string; requiresRate?: boolean }[] = [
  { key: "latest_available_rate", label: "Latest", requiresRate: true },
  { key: "conservative_scenario", label: "Conservative" },
  { key: "neutral_scenario", label: "Neutral" },
  { key: "optimistic_scenario", label: "Optimistic" },
  { key: "custom_educational_rate", label: "Custom" }
];

function fmtShort(currency: string, n: number): string {
  if (n >= 1_000_000) return `${currency} ${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 1000) return `${currency} ${Math.round(n / 1000)}k`;
  return `${currency} ${Math.round(n)}`;
}

// Client-side projection curve, scaled so its endpoint matches the backend's
// headline estimate. The chart is illustrative; the numbers come from the API.
function buildChart(P: number, PMT: number, months: number, annualRate: number, estValue: number) {
  const W = 620;
  const H = 190;
  const topPad = 14;
  const rm = annualRate / 100 / 12;
  const valueAt = (m: number) => (rm > 0 ? P * Math.pow(1 + rm, m) + PMT * ((Math.pow(1 + rm, m) - 1) / rm) : P + PMT * m);
  const contribAt = (m: number) => P + PMT * m;
  const rawEnd = valueAt(months) || 1;
  const scale = estValue > 0 && rawEnd > 0 ? estValue / rawEnd : 1;
  const step = Math.max(1, Math.ceil(months / 60));
  const ms: number[] = [];
  for (let m = 0; m <= months; m += step) ms.push(m);
  if (ms[ms.length - 1] !== months) ms.push(months);
  const maxY = Math.max(valueAt(months) * scale, contribAt(months)) * 1.06 || 1;
  const X = (m: number) => (m / Math.max(1, months)) * W;
  const Y = (v: number) => H - topPad - (v / maxY) * (H - topPad);
  const line = ms.map((m) => `${X(m).toFixed(1)},${Y(valueAt(m) * scale).toFixed(1)}`);
  const contrib = ms.map((m) => `${X(m).toFixed(1)},${Y(contribAt(m)).toFixed(1)}`);
  return {
    line: "M" + line.join(" L"),
    contrib: "M" + contrib.join(" L"),
    area: `M0,${H} L` + line.join(" L") + ` L${W},${H} Z`
  };
}

export function SimulationForm({ product, hasRate }: { product: InvestmentProductDetail; hasRate: boolean }) {
  const { token, isAuthenticated } = useAuth();
  const [amount, setAmount] = useState(50000);
  const [topup, setTopup] = useState(2000);
  const [months, setMonths] = useState(36);
  const [rateMode, setRateMode] = useState<WebRateMode>(hasRate ? "latest_available_rate" : "neutral_scenario");
  const [customRate, setCustomRate] = useState("10");
  const [includeFees, setIncludeFees] = useState(true);
  const [includeTax, setIncludeTax] = useState(false);

  const [result, setResult] = useState<ProductSpecificResult | null>(null);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const simulationRequestId = useRef(0);

  const rate = product.current_rate_snapshot ?? product.current_rate;
  const baseRate = rate?.rate_value;

  const run = useCallback(async () => {
    const requestId = ++simulationRequestId.current;
    setUpdating(true);
    setError(null);
    try {
      const simulation = await postProductSpecific(
        {
          product_slug: product.slug,
          initial_amount: amount.toFixed(2),
          monthly_topup: topup.toFixed(2),
          timeline_months: Math.max(1, Math.round(months)),
          rate_mode: rateMode,
          include_fees: includeFees,
          include_tax_estimate: includeTax,
          ...(rateMode === "custom_educational_rate" ? { custom_rate: Number(customRate || "0").toFixed(4) } : {})
        },
        token
      );
      if (requestId !== simulationRequestId.current) return;
      setResult(simulation);
    } catch {
      if (requestId === simulationRequestId.current) setError("Could not update the estimate. Check your connection or try a custom educational rate.");
    } finally {
      if (requestId === simulationRequestId.current) setUpdating(false);
    }
  }, [product.slug, amount, topup, months, rateMode, customRate, includeFees, includeTax, token]);

  // Live: recompute (debounced) whenever any input changes - no run button.
  useEffect(() => {
    const t = setTimeout(() => void run(), 350);
    return () => {
      clearTimeout(t);
      simulationRequestId.current += 1;
    };
  }, [run]);

  const yearsLabel = months < 12 ? `${months} months` : `${(months / 12).toFixed(months % 12 === 0 ? 0 : 1)} years`;

  const estValueStr = result
    ? result.estimated_maturity_value ?? result.estimated_net_value ?? result.estimated_gross_value ?? "0"
    : "0";
  const estValue = Number(estValueStr);
  const chart = useMemo(
    () => result ? buildChart(amount, topup, Math.max(1, Math.round(months)), result.rate_used ? Number(result.rate_used) : 0, estValue) : null,
    [amount, topup, months, result, estValue]
  );
  const sourceHref = safeExternalUrl(result?.source_url);
  const rateModeHelp = hasRate
    ? "Latest uses the published source-linked rate. The other modes remain educational assumptions."
    : "No current source-linked rate is published here. Scenario modes use educational assumptions that you can test, not provider forecasts.";

  return (
    <div className="flex flex-col gap-4 pb-10">
      <Link href="/simulate#research" className="inline-flex min-h-11 items-center gap-2 self-start text-[13px] font-semibold text-stageResearch transition hover:text-textPrimary">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to research
      </Link>

      {/* product header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-stageSimulate/25 bg-stageSimulateSoft/35 p-5 sm:p-6">
        <div>
          <h1 className="text-subhead text-textPrimary">{product.name}</h1>
          <p className="mt-1.5 text-caption text-textSecondary">
            <span className="font-semibold text-stageResearch">{product.category?.name ?? product.product_type}</span>
            <span aria-hidden> / </span>
            {product.provider?.name ?? "Provider not listed"}
          </p>
        </div>
        <div className="flex flex-wrap items-center divide-x divide-border">
          <TrustBadge className="px-2.5 first:pl-0" tone={freshnessBadgeTone[product.freshness_status] ?? "muted"}>{freshnessLabel(product.freshness_status)}</TrustBadge>
          <TrustBadge className="px-2.5" tone={riskBadgeTone(product.risk_level)}>{product.risk_level.replace(/_/g, " ")} risk</TrustBadge>
          <TrustBadge className="px-2.5 last:pr-0" tone="muted">{product.liquidity_level} liquidity</TrustBadge>
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[380px_1fr]">
        {/* INPUT PANEL */}
        <div className="rounded-lg border border-stagePlan/25 bg-stagePlanSoft/35 p-5 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-textPrimary"><SlidersHorizontal className="h-4 w-4 text-stagePlan" aria-hidden />Your assumptions</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stageSimulateSoft px-2.5 py-1 text-caption font-semibold text-stageSimulate" aria-live="polite">
              {updating ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}
              {updating ? "Recalculating" : "Estimate ready"}
            </span>
          </div>

          <Slider label="Initial amount" value={fmtShort(product.currency, amount)} min={0} max={1_000_000} minLabel={`${product.currency} 0`} maxLabel={`${product.currency} 1m`} step={1000} raw={amount} onChange={setAmount} />
          <Slider label="Monthly top-up" value={topup > 0 ? `${fmtShort(product.currency, topup)}/mo` : "None"} min={0} max={50_000} minLabel={`${product.currency} 0`} maxLabel={`${product.currency} 50k`} step={500} raw={topup} onChange={setTopup} />
          <Slider label="Timeline" value={yearsLabel} min={3} max={120} minLabel="3 months" maxLabel="10 years" step={1} raw={months} onChange={setMonths} />

          <div className="mt-5">
            <span className="text-caption font-medium text-textSecondary">Rate mode</span>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {RATE_MODES.map((m) => {
                const active = rateMode === m.key;
                const disabled = m.requiresRate && !hasRate;
                const label = m.key === "latest_available_rate" && baseRate ? `Latest ${baseRate}%` : m.label;
                return (
                  <button
                    key={m.key}
                    type="button"
                    disabled={disabled}
                    onClick={() => setRateMode(m.key)}
                    aria-pressed={active}
                    aria-describedby="rate-mode-help"
                    className={`min-h-11 rounded-full border px-3 text-xs font-semibold transition ${
                      active ? "border-stagePlan bg-stagePlan text-white" : "border-border bg-surface text-textSecondary hover:border-stagePlan/45 hover:text-stagePlan"
                    } ${disabled ? "opacity-40" : ""}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <p id="rate-mode-help" className="mt-2 text-caption leading-5 text-textTertiary">{rateModeHelp}</p>
            {rateMode === "custom_educational_rate" ? (
              <div className="mt-3">
                <span className="text-caption font-medium text-textSecondary">Custom annual rate (%)</span>
                <input
                  type="number"
                  value={customRate}
                  onChange={(e) => setCustomRate(e.target.value)}
                  aria-label="Custom annual rate (%)"
                  className="mt-2 min-h-11 w-full rounded-[10px] border border-border bg-surface px-3 py-2.5 text-sm font-semibold text-textPrimary focus:border-stagePlan focus:outline-none"
                />
              </div>
            ) : null}
          </div>

          <div className="mt-5 flex gap-2.5">
            <ToggleBtn label="Include fees" on={includeFees} onClick={() => setIncludeFees((v) => !v)} />
            <ToggleBtn label="Estimate tax" on={includeTax} onClick={() => setIncludeTax((v) => !v)} />
          </div>
        </div>

        {/* RESULTS */}
        <div className="flex min-w-0 flex-col gap-3.5">
          {error ? <p className="rounded-lg border border-danger/25 bg-dangerSoft px-4 py-3 text-sm font-medium text-danger">{error}</p> : null}

          {/* hero result + chart */}
          <div className="rounded-lg border border-stageSimulate/25 bg-stageSimulateSoft/30 p-5 sm:p-6" aria-busy={updating}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-caption font-medium text-textSecondary">Estimated value in {yearsLabel} · not guaranteed</p>
                <p className="mt-1.5 text-[34px] font-semibold leading-none tabular-nums text-stageSimulate sm:text-title">
                  {result ? formatKes(result.currency, estValueStr) : "Calculating..."}
                </p>
                <p className="mt-2 text-[13px] font-semibold text-textSecondary">
                  {result ? `${formatKes(result.currency, result.estimated_growth)} growth on ${formatKes(result.currency, result.total_contributions)} contributed` : "Adjust your plan to see an estimate."}
                </p>
              </div>
              {result ? (
                <div className="flex gap-4">
                  <Legend swatch={<span className="h-[3px] w-3.5 rounded-sm bg-stageSimulate" />}>Projected value</Legend>
                  <Legend swatch={<span className="h-0 w-3.5 border-t-2 border-dashed border-textTertiary" />}>Contributions</Legend>
                </div>
              ) : null}
            </div>
            <div className="relative mt-[18px]">
              <svg viewBox="0 0 620 190" preserveAspectRatio="none" className="block h-[190px] w-full" aria-hidden>
                <line x1="0" y1="63" x2="620" y2="63" stroke="rgb(var(--c-border) / 0.5)" strokeWidth="1" />
                <line x1="0" y1="126" x2="620" y2="126" stroke="rgb(var(--c-border) / 0.5)" strokeWidth="1" />
                {chart ? (
                  <>
                    <path d={chart.area} fill="rgb(var(--c-stageSimulate))" fillOpacity="0.12" />
                    <path d={chart.contrib} fill="none" stroke="rgb(var(--c-textTertiary))" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={chart.line} fill="none" stroke="rgb(var(--c-stageSimulate))" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                ) : null}
              </svg>
              {!chart ? (
                <div className="absolute inset-0 flex items-center justify-center gap-2 text-small font-medium text-textSecondary" role="status">
                  <LoaderCircle className="h-4 w-4 animate-spin text-stageSimulate" aria-hidden />
                  Calculating from your assumptions
                </div>
              ) : null}
              <div className="mt-2 flex justify-between text-[11px] text-textTertiary">
                <span>Now</span>
                <span>{yearsLabel}</span>
              </div>
            </div>
          </div>

          {/* breakdown */}
          <div className="grid gap-3.5 sm:grid-cols-3">
            <Stat label="Total contributions" value={result ? formatKes(result.currency, result.total_contributions) : "—"} />
            <Stat label="Estimated growth" value={result ? formatKes(result.currency, result.estimated_growth) : "—"} accent />
            <Stat label="Rate applied" value={result?.rate_used ? `${result.rate_used}%` : "—"} />
          </div>

          {/* source + watch */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="rounded-lg border border-stageResearch/25 bg-stageResearchSoft/55 p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.04em] text-stageResearch"><Circle className="h-3.5 w-3.5" aria-hidden />Rate review</p>
              <p className="mt-2 text-[13.5px] leading-[1.55] text-textSecondary">{result?.rate_source_label ?? "Source-linked rate applied once available."}</p>
              <div className="mt-2.5 flex flex-wrap items-center divide-x divide-stageResearch/25">
                {result ? <TrustBadge className="px-2.5 first:pl-0" tone={freshnessBadgeTone[result.freshness] ?? "muted"}>{freshnessLabel(result.freshness)}</TrustBadge> : null}
                {result ? <TrustBadge className="px-2.5" tone="muted">{confidenceLabel(result.source_confidence)}</TrustBadge> : null}
                {result?.snapshot_date ? <TrustBadge className="px-2.5 last:pr-0" tone="muted">as of {result.snapshot_date}</TrustBadge> : null}
              </div>
              {sourceHref ? (
                <a href={sourceHref} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold text-stageResearch">
                  View source <ExternalLink className="h-4 w-4" aria-hidden />
                </a>
              ) : null}
            </div>
            <div className="rounded-lg border border-warning/25 bg-amberSoft/55 p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.04em] text-warning"><CircleAlert className="h-4 w-4" aria-hidden />What to watch</p>
              <ul className="mt-2.5 flex flex-col gap-1.5">
                {(result?.warnings ?? ["Past performance does not guarantee future returns."]).map((w) => (
                  <li key={w} className="flex gap-2 text-[13px] leading-[1.5] text-textSecondary">
                    <Circle className="mt-1.5 h-2 w-2 shrink-0 fill-warning text-warning" aria-hidden />
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {result ? <NextSteps result={result} isAuthenticated={isAuthenticated} token={token} /> : null}

          {result ? <MoreDetail result={result} /> : null}

          {result?.disclaimer ? <p className="text-[11.5px] leading-[1.5] text-textTertiary">{result.disclaimer}</p> : null}
        </div>
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  minLabel,
  maxLabel,
  step,
  raw,
  onChange
}: {
  label: string;
  value: string;
  min: number;
  max: number;
  minLabel: string;
  maxLabel: string;
  step: number;
  raw: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="mt-[18px]">
      <div className="flex items-center justify-between">
        <span className="text-caption font-medium text-textSecondary">{label}</span>
        <span className="text-small font-semibold tabular-nums text-textPrimary">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={raw}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="mt-2.5 min-h-11 w-full accent-stagePlan"
      />
      <div className="-mt-1 flex justify-between text-[11px] tabular-nums text-textTertiary" aria-hidden>
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

function ToggleBtn({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-[10px] border px-3 py-2.5 text-[13px] font-semibold transition ${
        on ? "border-stagePlan bg-stagePlan text-white" : "border-border bg-surface text-textSecondary hover:border-stagePlan/45 hover:text-stagePlan"
      }`}
    >
      {on ? <Check className="h-4 w-4" aria-hidden /> : null}
      {label}
    </button>
  );
}

function Legend({ swatch, children }: { swatch: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-textSecondary">
      {swatch}
      {children}
    </span>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-surface px-[18px] py-4">
      <p className="text-xs font-semibold text-textTertiary">{label}</p>
      <p className={`mt-1.5 text-[19px] font-bold ${accent ? "text-stageSimulate" : "text-textPrimary"}`}>{value}</p>
    </div>
  );
}

function NextSteps({ result, isAuthenticated, token }: { result: ProductSpecificResult; isAuthenticated: boolean; token: string | null }) {
  const [status, setStatus] = useState<string | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const runIdRef = useRef(result.product_simulation_run_id);
  runIdRef.current = result.product_simulation_run_id;

  async function save() {
    if (!token) {
      setSignInOpen(true);
      return;
    }
    setBusy(true);
    try {
      await saveSimulationToJournal(runIdRef.current, token);
      setStatus("Saved to your journal as an amount range (not exact).");
    } catch {
      setStatus("Could not save to journal. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function review() {
    if (!token) {
      setSignInOpen(true);
      return;
    }
    setBusy(true);
    try {
      await requestSimulationReview(runIdRef.current, token);
      setStatus("Professional review requested with an amount range (exact amount not shared).");
    } catch {
      setStatus("Could not request review. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-stageReview/20 bg-stageReviewSoft/55 p-5">
      <p className="text-caption font-medium text-textSecondary">Next steps</p>
      {status ? <p className="mt-2 text-sm font-medium text-primaryText" role="status">{status}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2.5">
        <button type="button" onClick={save} disabled={busy} className="min-h-11 rounded-full bg-primary px-4 text-[13px] font-semibold text-white transition hover:bg-primaryDark disabled:opacity-60">
          Save to journal
        </button>
        <button type="button" onClick={review} disabled={busy} className="min-h-11 rounded-full border border-border bg-surface px-4 text-[13px] font-semibold text-textPrimary transition hover:bg-surfaceSubtle">
          Request professional review
        </button>
        <Link href="/simulate/virtual-portfolio" className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 text-[13px] font-semibold text-textPrimary transition hover:bg-surfaceSubtle">
          Add to what-if portfolio
        </Link>
      </div>
      <p className="mt-3.5 text-[11.5px] leading-[1.5] text-textTertiary">
        Saved to your journal as an amount range, never the exact figure. Estimates only, verify the rate with the provider or regulator before committing real money.
      </p>
      {!isAuthenticated ? (
        <p className="mt-2 text-[11.5px] text-textTertiary">Sign in to save or request a review. Browsing and simulating stay open to everyone.</p>
      ) : null}
      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
    </div>
  );
}

function MoreDetail({ result }: { result: ProductSpecificResult }) {
  const groups: Array<[string, string[]]> = [
    ["Assumptions", result.assumptions],
    ["Fee notes", result.fees_notes],
    ["Tax notes", result.tax_notes],
    ["Withdrawal & liquidity", result.liquidity_notes],
    ["Risk", result.risk_notes],
    ["Beginner mistakes", result.beginner_mistakes],
    ["Questions to ask the provider or a professional", result.questions_to_ask]
  ];
  const visible = groups.filter(([, items]) => items && items.length > 0);
  if (visible.length === 0) return null;
  return (
    <details className="rounded-lg border border-stageReview/20 bg-stageReviewSoft/40 p-5">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-textPrimary">More detail (assumptions, fees, tax, risk)</summary>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {visible.map(([title, items]) => (
          <div key={title}>
            <p className="text-caption font-medium text-textSecondary">{title}</p>
            <ul className="mt-2 space-y-1 text-sm text-textSecondary">
              {items.map((item) => (
                <li key={item} className="flex gap-2"><Circle className="mt-2 h-1.5 w-1.5 shrink-0 fill-stageReview text-stageReview" aria-hidden />{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
