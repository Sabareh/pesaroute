"use client";

import { Bookmark, BriefcaseBusiness, Check, CircleCheck, ExternalLink, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export type SavedScenario = {
  id: string;
  calculator: string;
  title: string;
  resultLabel: string;
  resultValue: string;
  details: Array<[string, string]>;
  assumptions: Array<[string, string]>;
  meaning: string;
  caution: string;
  savedAt: string;
};

type CalculatorKey = "savings" | "runway" | "inflation" | "rule72" | "chama" | "bond";
type Field = { key: string; label: string; defaultValue: string };
type Result = { label: string; value: string; rows: Array<[string, string]>; meaning: string; caution: string; visual?: { title: string; parts: Array<[string, number]> } };

const SESSION_KEY = "pesaroute_simulator_calculator_v2";

const calculators: Record<CalculatorKey, { title: string; body: string; fields: Field[] }> = {
  savings: {
    title: "Savings goal",
    body: "Work backwards from a target amount and deadline.",
    fields: [
      { key: "target", label: "Target amount (KES)", defaultValue: "120000" },
      { key: "current", label: "Saved already (KES)", defaultValue: "0" },
      { key: "months", label: "Months to target", defaultValue: "12" },
      { key: "rate", label: "Annual growth assumption (%)", defaultValue: "0" }
    ]
  },
  runway: {
    title: "Emergency runway",
    body: "See how long your buffer could cover essential spending.",
    fields: [
      { key: "savings", label: "Emergency savings (KES)", defaultValue: "60000" },
      { key: "expenses", label: "Monthly essentials (KES)", defaultValue: "20000" }
    ]
  },
  inflation: {
    title: "Inflation impact",
    body: "Estimate how changing prices can affect a future target.",
    fields: [
      { key: "amount", label: "Amount today (KES)", defaultValue: "10000" },
      { key: "years", label: "Years", defaultValue: "3" },
      { key: "inflation", label: "Annual inflation assumption (%)", defaultValue: "7" }
    ]
  },
  rule72: {
    title: "Rule of 72",
    body: "Estimate how long an amount could take to double at a stated rate.",
    fields: [{ key: "rate", label: "Annual rate assumption (%)", defaultValue: "12" }]
  },
  chama: {
    title: "Chama target",
    body: "Split a group savings target by members and months.",
    fields: [
      { key: "target", label: "Group target (KES)", defaultValue: "600000" },
      { key: "current", label: "Saved already (KES)", defaultValue: "60000" },
      { key: "members", label: "Members", defaultValue: "9" },
      { key: "months", label: "Months", defaultValue: "12" }
    ]
  },
  bond: {
    title: "Bond coupon income",
    body: "Estimate coupon payments from face value and coupon rate.",
    fields: [
      { key: "face", label: "Face value (KES)", defaultValue: "100000" },
      { key: "coupon", label: "Annual coupon (%)", defaultValue: "14" },
      { key: "payments", label: "Payments per year", defaultValue: "2" }
    ]
  }
};

const initialValues = Object.entries(calculators).reduce<Record<string, string>>((values, [key, calculator]) => {
  calculator.fields.forEach((field) => {
    values[`${key}.${field.key}`] = field.defaultValue;
  });
  return values;
}, {});

function money(value: number) {
  if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER) throw new RangeError("Calculation exceeds supported range");
  return `KES ${Math.round(value).toLocaleString("en-KE")}`;
}

function read(values: Record<string, string>, calculator: CalculatorKey, key: string) {
  return Number(values[`${calculator}.${key}`]);
}

function fieldLimits(calculator: CalculatorKey, key: string) {
  const whole = ["months", "years", "members", "payments"].includes(key);
  const positive = whole || key === "expenses" || (calculator === "rule72" && key === "rate");
  const max = key === "months" ? 1200 : key === "years" ? 100 : key === "payments" ? 365
    : key === "members" ? 100000 : ["rate", "coupon", "inflation"].includes(key) ? 100 : 1e12;
  return { min: positive ? (whole ? 1 : 0.01) : 0, max, step: whole ? 1 : "any" };
}

function validate(key: CalculatorKey, values: Record<string, string>) {
  const errors: Record<string, string> = {};
  for (const field of calculators[key].fields) {
    const raw = values[`${key}.${field.key}`];
    const value = Number(raw);
    const limits = fieldLimits(key, field.key);
    if (typeof raw !== "string" || !raw.trim() || !Number.isFinite(value)) errors[field.key] = "Enter a number.";
    else if (value < limits.min || value > limits.max) errors[field.key] = `Enter a value from ${limits.min.toLocaleString("en-KE")} to ${limits.max.toLocaleString("en-KE")}.`;
    else if (limits.step === 1 && !Number.isInteger(value)) errors[field.key] = "Enter a whole number.";
  }
  return errors;
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function calculate(key: CalculatorKey, values: Record<string, string>): Result {
  if (key === "savings") {
    const target = read(values, key, "target");
    const current = read(values, key, "current");
    const months = read(values, key, "months");
    const monthlyRate = read(values, key, "rate") / 100 / 12;
    const growth = Math.expm1(months * Math.log1p(monthlyRate));
    const currentFutureValue = current * (1 + growth);
    const gap = Math.max(0, target - currentFutureValue);
    const monthly = monthlyRate > 0 ? (gap * monthlyRate) / growth : gap / months;
    return {
      label: "Monthly amount to set aside",
      value: money(monthly),
      rows: [["Remaining gap", money(gap)], ["Current savings at deadline", money(currentFutureValue)]],
      visual: { title: "Your target at the deadline", parts: [["Existing savings at deadline", currentFutureValue], ["Remaining gap", gap]] },
      meaning: "Use this planning number before deciding where the savings should sit.",
      caution: "Use zero growth when you want a conservative target."
    };
  }
  if (key === "runway") {
    const months = read(values, key, "savings") / read(values, key, "expenses");
    return {
      label: "Emergency runway",
      value: `${round(months)} months`,
      rows: [["Approximate weeks", `${round(months * 4.345)} weeks`]],
      meaning: "This estimates how long your savings could cover essential expenses if income stopped.",
      caution: "Separate essentials from optional spending before relying on this number."
    };
  }
  if (key === "inflation") {
    const amount = read(values, key, "amount");
    const years = read(values, key, "years");
    const factor = (1 + read(values, key, "inflation") / 100) ** years;
    return {
      label: "Estimated future cost",
      value: money(amount * factor),
      rows: [["Future purchasing power of today's amount", money(amount / factor)]],
      visual: { title: "What makes up the future cost", parts: [["Cost today", amount], ["Extra cost from assumed inflation", amount * factor - amount]] },
      meaning: "Inflation can make the same goal cost more in future.",
      caution: "Your household inflation can differ from a national average."
    };
  }
  if (key === "rule72") {
    const years = 72 / read(values, key, "rate");
    return {
      label: "Estimated time to double",
      value: `${round(years)} years`,
      rows: [],
      meaning: "The rule of 72 is a quick mental estimate for compound growth.",
      caution: "A high stated rate usually comes with higher risk or uncertainty."
    };
  }
  if (key === "chama") {
    const target = read(values, key, "target");
    const current = read(values, key, "current");
    const members = read(values, key, "members");
    const months = read(values, key, "months");
    const gap = Math.max(0, target - current);
    return {
      label: "Monthly contribution per member",
      value: money(gap / members / months),
      rows: [["Group monthly contribution", money(gap / months)], ["Remaining target gap", money(gap)]],
      visual: { title: "Your group's target", parts: [["Saved already", current], ["Remaining gap", gap]] },
      meaning: "Use this before collecting money so every member can see the commitment.",
      caution: "Agree governance, signatories, records, and exit rules first."
    };
  }
  const face = read(values, key, "face");
  const annualIncome = face * (read(values, key, "coupon") / 100);
  const payments = read(values, key, "payments");
  return {
    label: "Estimated coupon payment",
    value: money(annualIncome / payments),
    rows: [["Annual coupon income", money(annualIncome)]],
    meaning: "This estimates periodic coupon cash flow from face value and coupon rate.",
    caution: "Actual outcomes also depend on purchase price, tax, fees, maturity, and secondary-market prices."
  };
}

export function CalculatorHub({
  onKeepScenario,
  planSummary
}: {
  onKeepScenario: (scenario: SavedScenario) => void;
  planSummary: string;
}) {
  const [selected, setSelected] = useState<CalculatorKey>("savings");
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [restored, setRestored] = useState(false);
  const [keptSignature, setKeptSignature] = useState("");
  const active = calculators[selected];
  const errors = useMemo(() => validate(selected, values), [selected, values]);
  const result = useMemo(() => {
    if (Object.keys(errors).length) return null;
    try { return calculate(selected, values); } catch { return null; }
  }, [selected, values, errors]);
  const assumptions = active.fields.map((field) => [field.label, values[`${selected}.${field.key}`] ?? field.defaultValue] as [string, string]);
  const signature = JSON.stringify([selected, result?.value, assumptions]);
  const isKept = signature === keptSignature;

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as { selected?: string; values?: Record<string, string> };
        if (parsed.selected && Object.hasOwn(calculators, parsed.selected)) setSelected(parsed.selected as CalculatorKey);
        if (parsed.values) setValues((current) => ({ ...current, ...parsed.values }));
      }
    } catch {
      // Session persistence is optional; the calculators still work without it.
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ selected, values }));
    } catch {
      // Ignore browser storage restrictions.
    }
  }, [restored, selected, values]);

  function keepScenario() {
    if (!result) return;
    onKeepScenario({
      id: `${selected}-${Date.now()}`,
      calculator: selected,
      title: active.title,
      resultLabel: result.label,
      resultValue: result.value,
      details: result.rows,
      assumptions,
      meaning: result.meaning,
      caution: result.caution,
      savedAt: new Date().toISOString()
    });
    setKeptSignature(signature);
  }

  return (
    <section aria-labelledby="simulate-panel-title">
      <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="simulate-panel-title" className="text-heading text-ink">Test one assumption at a time.</h2>
          <p className="mt-2 hidden max-w-2xl text-body text-ink2 sm:block">
            Choose a calculator, adjust the inputs, and keep the result with the assumptions that produced it.
          </p>
        </div>
        <Link
          href="/simulate/virtual-portfolio"
          className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-stageSimulate hover:underline"
        >
          <BriefcaseBusiness className="h-4 w-4" aria-hidden />
          Build a what-if portfolio
          <ExternalLink className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-stageSimulate/25 bg-surface lg:grid lg:grid-cols-[minmax(0,410px)_1fr]">
        <div className="border-b border-border p-5 sm:p-6 lg:border-b-0 lg:border-r">
          <label className="block" htmlFor="calculator-choice">
            <span className="text-caption text-ink3">Calculator</span>
            <select
              id="calculator-choice"
              aria-label="Calculator"
              value={selected}
              onChange={(event) => {
                setSelected(event.target.value as CalculatorKey);
                setKeptSignature("");
              }}
              className="mt-2 min-h-11 w-full rounded-control border border-border bg-surface px-3 text-body font-medium text-ink outline-none transition-colors focus:border-stageSimulate"
            >
              {Object.entries(calculators).map(([key, calculator]) => (
                <option key={key} value={key}>{calculator.title}</option>
              ))}
            </select>
          </label>

          <p className="mt-3 text-small text-ink2">{active.body}</p>
          <details className="mt-2 text-caption text-ink3"><summary className="min-h-11 cursor-pointer py-3">Plan context</summary><p className="pb-3">{planSummary}</p></details>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {active.fields.map((field) => (
              <label key={field.key} className="block">
                <span className="text-caption text-ink3">{field.label}</span>
                <input
                  value={values[`${selected}.${field.key}`] ?? field.defaultValue}
                  onChange={(event) => {
                    setValues((current) => ({ ...current, [`${selected}.${field.key}`]: event.target.value }));
                    setKeptSignature("");
                  }}
                  className="mt-2 min-h-11 w-full rounded-control border border-border bg-surface px-3 text-body font-semibold tabular-nums text-ink outline-none transition-colors focus:border-stageSimulate"
                  inputMode="decimal"
                  {...fieldLimits(selected, field.key)}
                  aria-invalid={Boolean(errors[field.key])}
                  aria-describedby={errors[field.key] ? `calculator-error-${field.key}` : undefined}
                  type="number"
                />
                {errors[field.key] ? <span id={`calculator-error-${field.key}`} className="mt-1 block text-small text-danger">{errors[field.key]}</span> : null}
              </label>
            ))}
          </div>
        </div>

        <div className="flex min-h-[420px] flex-col bg-stageSimulateSoft/55 p-5 sm:p-7 lg:p-8" aria-live="polite">
          {result ? <>
          <div>
            <p className="text-caption font-semibold text-stageSimulate">{result.label}</p>
            <p key={result.value} className="pr-result-change mt-2 text-[34px] font-semibold leading-tight tabular-nums text-stageSimulate sm:text-[42px]">{result.value}</p>
          </div>

          {result.rows.length ? (
            <dl className="mt-7 divide-y divide-border border-y border-border">
              {result.rows.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-5 py-3 text-small">
                  <dt className="text-ink2">{label}</dt>
                  <dd className="font-semibold tabular-nums text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {result.visual ? <figure className="mt-6" aria-label={result.visual.title}>
            <figcaption className="text-small font-semibold text-ink">{result.visual.title}</figcaption>
            <div className="relative mt-3 h-12 overflow-hidden rounded-[4px] bg-surfaceMuted" aria-hidden>
              {result.visual.parts.map(([label, value], index) => (
                <div key={label} className={`pr-calculation-segment absolute inset-0 ${index === 0 ? "origin-left bg-[#139F9B]" : "origin-right bg-[#F28C6F]"}`} style={{ transform: `scaleX(${value / (result.visual!.parts.reduce((sum, part) => sum + part[1], 0) || 1)})` }} />
              ))}
            </div>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              {result.visual.parts.map(([label, value], index) => <div key={label}>
                <dt className="flex items-center gap-2 text-caption text-ink2"><span className="h-3 w-3 shrink-0" style={{ backgroundColor: index === 0 ? "#139F9B" : "#F28C6F" }} aria-hidden />{label}</dt><dd className="mt-1 text-small font-semibold tabular-nums text-ink">{money(value)}</dd>
              </div>)}
            </dl>
          </figure> : null}

          <div className="mt-7 grid gap-5 border-t border-border pt-6 md:grid-cols-2">
            <div className="md:pr-5">
              <h3 className="flex items-center gap-2 text-subhead text-ink"><CircleCheck className="h-5 w-5 flex-none text-stageSimulate" aria-hidden />What this result means</h3>
              <p className="mt-2 text-small text-ink2">{result.meaning}</p>
            </div>
            <div className="md:border-l md:border-warning/25 md:pl-5">
              <h3 className="flex items-center gap-2 text-subhead text-ink"><TriangleAlert className="h-5 w-5 flex-none text-warning" aria-hidden />What could change it</h3>
              <p className="mt-2 text-small text-ink2">{result.caution}</p>
            </div>
          </div>

          </> : <div><h3 className="text-subhead text-ink">Check your inputs</h3><p className="mt-2 text-small text-ink2">{Object.keys(errors).length ? "Correct the highlighted fields to calculate and keep a result." : "These inputs exceed the supported calculation range. Reduce the amount, rate, or timeline."} No replacement assumptions have been used.</p></div>}
          <div className="mt-auto flex flex-col gap-3 pt-7 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-caption text-ink3">Educational estimate only. This result does not select a provider or move money.</p>
            <button
              type="button"
              onClick={keepScenario}
              disabled={!result}
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-small font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${isKept ? "border border-stageSimulate/30 bg-stageSimulateSoft text-stageSimulate" : "bg-primary text-white hover:bg-primaryStrong"}`}
            >
              {isKept ? <Check className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}
              {isKept ? "Kept in this session" : "Keep in this session"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
