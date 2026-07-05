"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PremiumCard } from "../components/maliprime";

type CalculatorKey = "savings" | "runway" | "inflation" | "rule72" | "chama" | "bond";
type Field = { key: string; label: string; defaultValue: string };
type Result = { label: string; value: string; rows: Array<[string, string]>; meaning: string; caution: string };

const calculators: Record<CalculatorKey, { title: string; body: string; fields: Field[] }> = {
  savings: {
    title: "Savings goal",
    body: "Work backwards from a target amount and deadline.",
    fields: [
      { key: "target", label: "Target amount (KES)", defaultValue: "120000" },
      { key: "current", label: "Saved already (KES)", defaultValue: "0" },
      { key: "months", label: "Months to target", defaultValue: "12" },
      { key: "rate", label: "Annual growth %", defaultValue: "0" }
    ]
  },
  runway: {
    title: "Emergency runway",
    body: "See how long your buffer covers essential spending.",
    fields: [
      { key: "savings", label: "Emergency savings (KES)", defaultValue: "60000" },
      { key: "expenses", label: "Monthly essentials (KES)", defaultValue: "20000" }
    ]
  },
  inflation: {
    title: "Inflation impact",
    body: "Estimate how prices can change a target over time.",
    fields: [
      { key: "amount", label: "Amount today (KES)", defaultValue: "10000" },
      { key: "years", label: "Years", defaultValue: "3" },
      { key: "inflation", label: "Annual inflation %", defaultValue: "7" }
    ]
  },
  rule72: {
    title: "Rule of 72",
    body: "Quickly estimate years to double at a given rate.",
    fields: [{ key: "rate", label: "Annual rate %", defaultValue: "12" }]
  },
  chama: {
    title: "Chama target",
    body: "Split a group savings target by members and months.",
    fields: [
      { key: "target", label: "Target amount (KES)", defaultValue: "600000" },
      { key: "current", label: "Saved already (KES)", defaultValue: "60000" },
      { key: "members", label: "Members", defaultValue: "9" },
      { key: "months", label: "Months", defaultValue: "12" }
    ]
  },
  bond: {
    title: "Bond coupon income",
    body: "Estimate coupon payment from face value and coupon rate.",
    fields: [
      { key: "face", label: "Face value (KES)", defaultValue: "100000" },
      { key: "coupon", label: "Annual coupon %", defaultValue: "14" },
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
  return `KES ${Math.round(value).toLocaleString("en-KE")}`;
}

function read(values: Record<string, string>, calculator: CalculatorKey, key: string, fallback: number) {
  const parsed = Number(String(values[`${calculator}.${key}`] ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function calculate(key: CalculatorKey, values: Record<string, string>): Result {
  if (key === "savings") {
    const target = read(values, key, "target", 120000);
    const current = read(values, key, "current", 0);
    const months = Math.max(1, Math.round(read(values, key, "months", 12)));
    const monthlyRate = Math.max(0, read(values, key, "rate", 0)) / 100 / 12;
    const currentFutureValue = current * (1 + monthlyRate) ** months;
    const gap = Math.max(0, target - currentFutureValue);
    const monthly = monthlyRate > 0 ? (gap * monthlyRate) / ((1 + monthlyRate) ** months - 1) : gap / months;
    return {
      label: "Monthly amount to set aside",
      value: money(monthly),
      rows: [["Remaining gap", money(gap)], ["Current savings at deadline", money(currentFutureValue)]],
      meaning: "Use this as a planning number before choosing where to hold the savings.",
      caution: "Use zero growth for a conservative target."
    };
  }
  if (key === "runway") {
    const months = read(values, key, "savings", 60000) / read(values, key, "expenses", 20000);
    return {
      label: "Emergency runway",
      value: `${round(months)} months`,
      rows: [["Approximate weeks", `${round(months * 4.345)} weeks`]],
      meaning: "This estimates how long savings could cover essential expenses if income stopped.",
      caution: "Separate essentials from wants before relying on this number."
    };
  }
  if (key === "inflation") {
    const amount = read(values, key, "amount", 10000);
    const years = Math.max(1, Math.round(read(values, key, "years", 3)));
    const factor = (1 + Math.max(0, read(values, key, "inflation", 7)) / 100) ** years;
    return {
      label: "Estimated future cost",
      value: money(amount * factor),
      rows: [["Future purchasing power of today's amount", money(amount / factor)]],
      meaning: "Inflation can make the same target cost more in future.",
      caution: "Actual inflation differs by household and product."
    };
  }
  if (key === "rule72") {
    const years = 72 / read(values, key, "rate", 12);
    return {
      label: "Estimated time to double",
      value: `${round(years)} years`,
      rows: [],
      meaning: "The rule of 72 is a quick mental estimate for compound growth.",
      caution: "A high rate usually carries higher risk or uncertainty."
    };
  }
  if (key === "chama") {
    const target = read(values, key, "target", 600000);
    const current = read(values, key, "current", 60000);
    const members = Math.max(1, Math.round(read(values, key, "members", 9)));
    const months = Math.max(1, Math.round(read(values, key, "months", 12)));
    const gap = Math.max(0, target - current);
    return {
      label: "Monthly contribution per member",
      value: money(gap / members / months),
      rows: [["Group monthly contribution", money(gap / months)], ["Remaining target gap", money(gap)]],
      meaning: "Use this before collecting money so every member understands the commitment.",
      caution: "Agree governance, signatories, records, and exit rules first."
    };
  }
  const face = read(values, key, "face", 100000);
  const annualIncome = face * (Math.max(0, read(values, key, "coupon", 14)) / 100);
  const payments = Math.max(1, Math.round(read(values, key, "payments", 2)));
  return {
    label: "Estimated coupon payment",
    value: money(annualIncome / payments),
    rows: [["Annual coupon income", money(annualIncome)]],
    meaning: "This estimates periodic coupon cashflow from face value and coupon rate.",
    caution: "Actual returns also depend on purchase price, tax, fees, maturity, and secondary-market prices."
  };
}

export function CalculatorHub() {
  const [selected, setSelected] = useState<CalculatorKey>("savings");
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const active = calculators[selected];
  const result = useMemo(() => calculate(selected, values), [selected, values]);

  return (
    <section className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-6">
        <ToolSection
          title="Popular tools"
          tools={[
            { title: "Compare products", body: "Filter products, compare 2-4, then simulate one.", href: "#product-browser" },
            { title: "What-if portfolio", body: "Build an educational portfolio with virtual money.", href: "/simulate/virtual-portfolio" },
            { title: calculators.savings.title, body: calculators.savings.body, key: "savings" },
            { title: calculators.runway.title, body: calculators.runway.body, key: "runway" }
          ]}
          selected={selected}
          onSelect={setSelected}
        />
        <ToolSection
          title="Planning calculators"
          tools={[
            { title: calculators.inflation.title, body: calculators.inflation.body, key: "inflation" },
            { title: calculators.rule72.title, body: calculators.rule72.body, key: "rule72" }
          ]}
          selected={selected}
          onSelect={setSelected}
        />
        <ToolSection
          title="Kenya-specific calculators"
          tools={[
            { title: calculators.chama.title, body: calculators.chama.body, key: "chama" },
            { title: calculators.bond.title, body: calculators.bond.body, key: "bond" }
          ]}
          selected={selected}
          onSelect={setSelected}
        />
      </div>

      <PremiumCard className="lg:sticky lg:top-24 lg:self-start">
        <p className="text-xs font-semibold uppercase tracking-[0.05em] text-textTertiary">Calculator</p>
        <h2 className="mt-2 text-xl font-semibold tracking-[-0.01em] text-textPrimary">{active.title}</h2>
        <p className="mt-2 text-sm leading-6 text-textSecondary">{active.body}</p>
        <div className="mt-5 space-y-3">
          {active.fields.map((field) => (
            <label key={field.key} className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.04em] text-textTertiary">{field.label}</span>
              <input
                value={values[`${selected}.${field.key}`] ?? field.defaultValue}
                onChange={(event) => setValues((current) => ({ ...current, [`${selected}.${field.key}`]: event.target.value }))}
                className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm font-semibold text-textPrimary outline-none transition focus:border-primary/60"
                inputMode="decimal"
              />
            </label>
          ))}
        </div>
        <div className="mt-5 rounded-lg border border-emerald/20 bg-mint p-4">
          <p className="text-xs font-semibold uppercase text-emerald">{result.label}</p>
          <p className="mt-1 text-2xl font-bold tracking-[-0.02em] text-emerald">{result.value}</p>
          {result.rows.map(([label, value]) => (
            <div key={label} className="mt-3 flex justify-between gap-4 text-sm">
              <span className="text-textSecondary">{label}</span>
              <span className="font-semibold text-textPrimary">{value}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-6 text-textSecondary">{result.meaning}</p>
        <p className="mt-2 text-xs leading-5 text-textTertiary">{result.caution}</p>
      </PremiumCard>
    </section>
  );
}

function ToolSection({
  title,
  tools,
  selected,
  onSelect
}: {
  title: string;
  tools: Array<{ title: string; body: string; key?: CalculatorKey; href?: string }>;
  selected: CalculatorKey;
  onSelect: (key: CalculatorKey) => void;
}) {
  return (
    <div>
      <h2 className="text-lg font-semibold tracking-[-0.01em] text-textPrimary">{title}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {tools.map((tool) =>
          tool.href ? (
            <Link key={tool.title} href={tool.href} className="rounded-lg border border-border bg-surface p-4 shadow-card transition hover:border-borderStrong">
              <ToolContent title={tool.title} body={tool.body} meta="Open tool" />
            </Link>
          ) : (
            <button
              key={tool.key}
              type="button"
              onClick={() => tool.key && onSelect(tool.key)}
              className={`rounded-lg border p-4 text-left shadow-card transition ${
                tool.key === selected ? "border-primary bg-mint" : "border-border bg-surface hover:border-borderStrong"
              }`}
            >
              <ToolContent title={tool.title} body={tool.body} meta="Open calculator" />
            </button>
          )
        )}
      </div>
    </div>
  );
}

function ToolContent({ title, body, meta }: { title: string; body: string; meta: string }) {
  return (
    <>
      <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-textPrimary">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-textSecondary">{body}</p>
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.05em] text-primary">{meta}</p>
    </>
  );
}
