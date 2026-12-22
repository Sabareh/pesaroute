"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { SavedScenario } from "../../simulate/CalculatorHub";

type WorkingRecord = { plan?: Record<string, string>; compareSlugs?: string[]; scenarios?: SavedScenario[] };
const labels: Record<string, string> = {
  emergency_buffer: "Emergency buffer", near_term_goal: "Near-term goal", steady_growth: "Steady growth", group_goal: "Group goal", income: "Income",
  under_20k: "Under KES 20,000", "20k_100k": "KES 20,000 - 100,000", "100k_500k": "KES 100,000 - 500,000", over_500k: "Over KES 500,000",
  under_3_months: "Under 3 months", "3_to_12_months": "3 - 12 months", "1_to_3_years": "1 - 3 years", over_3_years: "Over 3 years",
  anytime: "Anytime", within_a_week: "Within a week", at_maturity: "At maturity", not_sure: "Not sure"
};

export function WorkingDecision() {
  const [record, setRecord] = useState<WorkingRecord | null>(null);
  useEffect(() => {
    try {
      const parsed = JSON.parse(sessionStorage.getItem("pesaroute_simulator_workspace_v1") ?? "null") as WorkingRecord | null;
      if (parsed && typeof parsed === "object") setRecord(parsed);
    } catch { /* Saved snapshots remain available when session storage is restricted. */ }
  }, []);
  if (!record) return null;
  const plan = record.plan;
  const slugs = Array.isArray(record.compareSlugs) ? record.compareSlugs.filter((slug) => typeof slug === "string").slice(0, 4) : [];
  const scenarios = Array.isArray(record.scenarios) ? record.scenarios.filter((scenario) => typeof scenario?.title === "string" && Array.isArray(scenario.assumptions)).slice(0, 8) : [];
  return <section aria-labelledby="working-record-title" className="border-y border-border py-6">
    <h2 id="working-record-title" className="text-heading text-ink">Your working decision</h2>
    <p className="mt-2 text-small text-ink2">The same plan, shortlist, and kept calculations used in Markets and Simulate. This record stays in this browser session; it is not sent to your account.</p>
    {plan ? <dl className="mt-5 grid grid-cols-2 gap-5 border-y border-border py-4 sm:grid-cols-4">
      {[["Purpose", labels[plan.goal]], ["Amount", plan.amountMode === "private" ? "Private" : labels[plan.amountRange]], ["Timeline", labels[plan.timeline]], ["Access", labels[plan.access]]].map(([label, value]) => <div key={label}><dt className="text-caption text-ink3">{label}</dt><dd className="mt-1 text-small font-semibold text-ink">{value ?? "Not set"}</dd></div>)}
    </dl> : null}
    <h3 className="mt-6 text-subhead text-ink">Shortlist ({slugs.length})</h3>
    {slugs.length ? <ul className="mt-3 divide-y divide-border">{slugs.map((slug) => <li key={slug}><Link href={`/marketplace/products/${encodeURIComponent(slug)}`} className="block py-3 text-small capitalize text-primary underline underline-offset-4">{slug.replace(/-/g, " ")}</Link></li>)}</ul> : <p className="mt-2 text-small text-ink2">No products selected yet.</p>}
    <h3 className="mt-6 text-subhead text-ink">Kept calculations ({scenarios.length})</h3>
    {scenarios.map((scenario) => <details key={scenario.id} className="mt-3 border-b border-border py-3">
      <summary className="cursor-pointer text-small font-semibold text-ink">{scenario.title}: {scenario.resultValue}</summary>
      <dl className="mt-3 space-y-2">{scenario.assumptions.map(([label, value]) => <div key={label} className="flex justify-between gap-5 text-small"><dt className="text-ink2">{label}</dt><dd className="text-ink">{value}</dd></div>)}</dl>
      <p className="mt-3 text-caption text-ink3">{scenario.caution}</p>
    </details>)}
    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
      <Link href="/simulate#review" className="inline-flex min-h-11 items-center text-small font-semibold text-primary">Review in Simulate</Link>
      <Link href="/marketplace#verify" className="inline-flex min-h-11 items-center text-small font-semibold text-primary">Check evidence in Markets</Link>
    </div>
  </section>;
}
