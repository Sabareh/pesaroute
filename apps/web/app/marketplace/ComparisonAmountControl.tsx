"use client";

import { Calculator } from "lucide-react";
import type { FormEvent } from "react";

export function ComparisonAmountControl({
  value,
  appliedValue,
  error,
  onChange,
  onApply
}: {
  value: string;
  appliedValue: string;
  error?: string;
  onChange: (value: string) => void;
  onApply: () => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply();
  }

  return (
    <form onSubmit={submit} className="grid gap-4 border-l-2 border-stageCompare pl-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)] lg:items-end">
      <div>
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-stageCompare" aria-hidden />
          <h3 className="text-small font-semibold text-ink">Shared illustration amount</h3>
        </div>
        <p className="mt-1 max-w-2xl text-caption leading-5 text-ink2">
          Supported KES products use the same amount for one-year educational estimates. This does not place or move money.
        </p>
        {appliedValue ? <p className="mt-1 text-caption font-semibold text-stageCompare">Currently using KES {Number(appliedValue).toLocaleString("en-KE")}</p> : null}
      </div>
      <div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="flex min-h-11 min-w-0 flex-1 items-center rounded-control border border-border bg-surface px-3 focus-within:border-stageCompare">
            <span className="mr-2 text-caption font-semibold text-ink3">KES</span>
            <span className="sr-only">Shared comparison amount in Kenyan shillings</span>
            <input
              type="text"
              inputMode="decimal"
              value={value}
              onChange={(event) => onChange(event.target.value.replace(/[^0-9.]/g, ""))}
              placeholder="100000"
              className="min-w-0 flex-1 bg-transparent text-small tabular-nums text-ink outline-none placeholder:text-ink3"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "comparison-amount-error" : undefined}
            />
          </label>
          <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-control bg-stageCompare px-4 text-small font-semibold text-white hover:bg-stageCompare/90">
            Update estimates
          </button>
        </div>
        {error ? <p id="comparison-amount-error" role="alert" className="mt-2 text-caption font-semibold text-danger">{error}</p> : null}
      </div>
    </form>
  );
}
