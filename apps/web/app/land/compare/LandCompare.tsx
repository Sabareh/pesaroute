"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Field, Input, PremiumCard, TrustBadge } from "../../components/maliprime";
import { postLandCompare, type LandCompareResult } from "../../lib/api";

const SCENARIOS = ["conservative", "neutral", "optimistic"];
const money = (value: unknown) => (typeof value === "string" || typeof value === "number") && Number.isFinite(Number(value)) ? `KES ${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 2 }).format(Number(value))}` : "Unavailable";
const validAmount = (value: string) => /^\d{1,14}(\.\d{1,2})?$/.test(value) && Number.isFinite(Number(value));

export function LandCompare() {
  const params = useSearchParams();
  const suppliedPrice = params.get("price") ?? "";
  const [landPrice, setLandPrice] = useState(validAmount(suppliedPrice) && Number(suppliedPrice) > 0 ? suppliedPrice : "1500000");
  const context = (params.get("context") ?? "").slice(0, 160);
  const [years, setYears] = useState("5");
  const [scenario, setScenario] = useState("neutral");
  const [txCost, setTxCost] = useState("");
  const [result, setResult] = useState<{ data: LandCompareResult; inputs: string; years: number; price: string; cost: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  const inputKey = JSON.stringify([landPrice, years, scenario, txCost]);
  const stale = result !== null && result.inputs !== inputKey;

  async function run() {
    if (active.current) return;
    const invalid: Record<string, string> = {};
    if (!validAmount(landPrice) || Number(landPrice) <= 0) invalid.price = "Enter a positive KES amount, with at most two decimal places.";
    if (!/^\d+$/.test(years) || Number(years) < 1 || Number(years) > 50) invalid.years = "Enter a whole number from 1 to 50 years.";
    if (txCost && !validAmount(txCost)) invalid.cost = "Enter zero or a positive KES amount, with at most two decimal places.";
    setErrors(invalid);
    setError(null);
    if (Object.keys(invalid).length) {
      document.getElementById(`land-${Object.keys(invalid)[0]}`)?.focus();
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    setLoading(true);
    setResult(null);
    try {
      const data = await postLandCompare({ land_price: landPrice, holding_period_years: Number(years), appreciation_scenario: scenario, transaction_cost_estimate: txCost || undefined }, controller.signal);
      if (!controller.signal.aborted) setResult({ data, inputs: inputKey, years: Number(years), price: landPrice, cost: txCost });
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof Error && e.name !== "TimeoutError" && e.name !== "TypeError" ? e.message : "Could not reach the comparison service. Your inputs are still here.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
      active.current = null;
    }
  }

  const land = result?.data.land_scenario;
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <PremiumCard>
        <form onSubmit={(event) => { event.preventDefault(); void run(); }} noValidate>
          {context ? <p className="mb-4 break-words text-sm text-textSecondary">Your selected example: {context}. Check whether the amount covers one acre or the whole property, then adjust it for your comparison.</p> : null}
          <fieldset disabled={loading} className="min-w-0">
            <legend className="mb-4 text-base font-semibold">Your assumptions</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Land price (KES)">
                <Input className="min-h-11 !text-base" id="land-price" value={landPrice} inputMode="decimal" maxLength={17} aria-invalid={!!errors.price} aria-describedby={errors.price ? "land-price-error" : "land-price-hint"} onChange={(e) => setLandPrice(e.target.value)} />
                <span id="land-price-hint" className="text-sm text-textSecondary">Use the total purchase price, not just your deposit. For example, 1500000.</span>
                {errors.price ? <span id="land-price-error" className="text-sm text-danger">{errors.price}</span> : null}
              </Field>
              <Field label="Holding period (years)">
                <Input className="min-h-11 !text-base" id="land-years" value={years} inputMode="numeric" maxLength={3} aria-invalid={!!errors.years} aria-describedby={errors.years ? "land-years-error" : "land-years-hint"} onChange={(e) => setYears(e.target.value)} />
                <span id="land-years-hint" className="text-sm text-textSecondary">How long you plan to keep the land: 1 to 50 whole years.</span>
                {errors.years ? <span id="land-years-error" className="text-sm text-danger">{errors.years}</span> : null}
              </Field>
              <Field label="Transaction cost estimate (KES, optional)">
                <Input className="min-h-11 !text-base" id="land-cost" value={txCost} inputMode="decimal" maxLength={17} aria-invalid={!!errors.cost} aria-describedby="land-cost-hint" onChange={(e) => setTxCost(e.target.value)} />
                <span id="land-cost-hint" className={`text-sm ${errors.cost ? "text-danger" : "text-textSecondary"}`}>{errors.cost ?? "Enter your combined one-off transaction costs. Leave blank if unknown; the result will exclude them."}</span>
              </Field>
            </div>
            <div className="mt-4 flex flex-col gap-2" role="group" aria-label="Appreciation scenario">
              <span className="text-sm font-semibold">Growth scenario</span>
              <p className="text-sm text-textSecondary">Appreciation means an increase in the land&apos;s value. Each scenario uses different example growth rates for land and the alternatives; the rates appear with your results.</p>
              <div className="flex flex-wrap gap-2">
                {SCENARIOS.map((sc) => <button key={sc} type="button" aria-pressed={scenario === sc} onClick={() => setScenario(sc)} className={`min-h-11 rounded-md border px-3 py-2 text-sm capitalize ${scenario === sc ? "border-primary bg-primary text-white" : "border-border hover:border-borderStrong"}`}>{sc}</button>)}
              </div>
            </div>
            <button type="submit" className="mt-4 min-h-11 w-full rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 sm:w-auto">{loading ? "Comparing..." : "Compare"}</button>
          </fieldset>
        </form>
        <p className="mt-4 text-sm text-textSecondary">The rates are examples, not current product offers or forecasts. Results exclude taxes, ongoing costs and rental income. They also do not account for how soon you may need your money back.</p>
        {error ? <p role="alert" className="mt-4 text-sm text-danger">{error} Select Compare to try again.</p> : null}
      </PremiumCard>
      <div role="status" className="text-sm text-textSecondary">{loading ? "Calculating your comparison." : stale ? "You changed your inputs. The results below still use your previous values. Select Compare to recalculate." : result ? "Comparison ready. Review the rates and excluded costs below." : ""}</div>
      {result && land ? (
        <section aria-label={stale ? "Previous comparison" : "Comparison results"} className="flex min-w-0 flex-col gap-4 [overflow-wrap:anywhere]">
          <h2 className="text-xl font-semibold">{stale ? "Previous comparison" : "Comparison results"}</h2>
          <p className="text-sm text-textSecondary">Starting amount: {money(result.price)}. Holding period: {result.years} {result.years === 1 ? "year" : "years"}. {result.cost ? `Entered transaction costs: ${money(result.cost)}.` : "Transaction costs not included."}</p>
          <p className="text-sm text-textSecondary">{result.data.warning}</p>
          <PremiumCard>
            <h3 className="text-base font-semibold">Land</h3>
            <p className="mt-2 text-sm text-textSecondary">Estimated value after {result.years} {result.years === 1 ? "year" : "years"}: <strong className="tabular-nums text-textPrimary">{money(land.estimated_value)}</strong></p>
            {result.cost ? <p className="mt-1 text-sm">After entered transaction costs: {money(land.estimated_value_after_costs)}</p> : null}
            <p className="mt-1 text-sm text-textSecondary">Assumed annual appreciation: {String(land.assumed_appreciation_rate)}%. {String(land.note ?? "")}</p>
          </PremiumCard>
          <div className="grid gap-3 sm:grid-cols-2">
            {result.data.alternatives.map((a, idx) => <PremiumCard key={idx}>
              <h3 className="text-base font-semibold">{String(a.label)}</h3>
              <p className="mt-1 text-sm text-textSecondary">Estimated value: <strong className="tabular-nums text-textPrimary">{money(a.estimated_value)}</strong></p>
              <p className="mt-1 text-sm text-textSecondary">Assumed annual rate: {String(a.assumed_rate)}%</p>
              <div className="mt-2 flex flex-wrap gap-2"><TrustBadge tone="muted">liquidity: {String(a.liquidity)}</TrustBadge><TrustBadge tone="muted">risk: {String(a.risk)}</TrustBadge></div>
            </PremiumCard>)}
          </div>
          <p className="text-sm text-textSecondary">{result.data.liquidity_comparison}</p>
          <p className="text-sm text-textSecondary">{result.data.risk_comparison}</p>
          <p className="text-sm text-textSecondary">{result.data.disclaimer}</p>
        </section>
      ) : null}
    </div>
  );
}
