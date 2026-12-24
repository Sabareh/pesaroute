import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, ClipboardCheck, FileSearch, GitCompareArrows, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Decision workspace",
  description:
    "Build a PesaRoute Comparison Brief by setting the job, checking product evidence, and keeping unanswered questions visible."
};

const DECISION_STEPS = [
  {
    title: "Name the job your money must do",
    body: "Set the purpose, deadline, access need, and downside before looking at returns.",
    href: "/learn/tracks/money-foundations",
    icon: BookOpen
  },
  {
    title: "Find products worth comparing",
    body: "Narrow the directory by purpose and product type, then shortlist two to four options.",
    href: "/marketplace/finder",
    icon: GitCompareArrows
  },
  {
    title: "Check the claims and assumptions",
    body: "Inspect source dates, fees, access rules, and provider evidence.",
    href: "/check",
    icon: ShieldCheck
  },
  {
    title: "Write a comparison you can explain",
    body: "Keep the differences, missing facts, questions, and your pause rule together in one brief.",
    href: "/marketplace/brief",
    icon: ClipboardCheck
  }
];

export default function DecisionWorkspacePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="border-b border-border pb-8">
        <h1 className="max-w-4xl text-3xl font-normal leading-tight text-textPrimary sm:text-5xl">
          Compare investment products with reasons you can defend.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-textSecondary sm:text-lg">
          Set the job, compare the evidence, and keep the questions you still need answered.
        </p>
        <div className="mt-6">
          <Link href="/marketplace/compare" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">
            Start a comparison <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </header>

      <section className="grid gap-8 border-b border-border py-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center" aria-labelledby="brief-preview-title">
        <div className="max-w-xl">
          <FileSearch className="h-6 w-6 text-primary" aria-hidden />
          <h2 id="brief-preview-title" className="mt-4 text-2xl font-medium text-textPrimary sm:text-3xl">Turn product claims into an evidence brief.</h2>
          <p className="mt-3 text-base leading-7 text-textSecondary">Keep the job, access rule, source checks, and unanswered questions in one place before you commit money elsewhere.</p>
          <Link href="/marketplace/brief" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline decoration-borderStrong underline-offset-4 hover:decoration-primary">
            Open your Comparison Brief <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div className="overflow-hidden rounded-lg border border-border bg-surface" aria-label="Example Comparison Brief structure">
          <div className="flex items-center justify-between border-b border-border bg-surfaceSubtle px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-textPrimary">Comparison Brief</p>
              <p className="mt-1 text-xs text-textTertiary">Example structure</p>
            </div>
            <ClipboardCheck className="h-5 w-5 text-primary" aria-hidden />
          </div>
          {[
            ["Job", "What this money must do"],
            ["Access", "When you may need it back"],
            ["Evidence", "Fees, source date, and withdrawal rule"],
            ["Questions", "Missing facts kept visible"]
          ].map(([label, value]) => (
            <div key={label} className="grid grid-cols-[88px_minmax(0,1fr)_20px] items-center gap-3 border-b border-border px-5 py-4 last:border-b-0">
              <p className="text-xs font-semibold text-textTertiary">{label}</p>
              <p className="text-sm text-textPrimary">{value}</p>
              <Check className="h-4 w-4 text-primary" aria-hidden />
            </div>
          ))}
        </div>
      </section>

      <section className="py-8" aria-labelledby="decision-path-title">
        <div className="border-b border-border pb-4">
          <h2 id="decision-path-title" className="text-2xl font-medium text-textPrimary">Your decision path</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-textSecondary">Each step adds evidence to the same Comparison Brief.</p>
        </div>
        <div className="divide-y divide-border">
          {DECISION_STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <Link key={step.title} href={step.href} className="group relative grid grid-cols-[48px_minmax(0,1fr)] gap-4 py-6 pr-8 sm:grid-cols-[48px_minmax(0,1fr)_24px] sm:items-center sm:pr-0">
                <div className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surfaceSubtle text-primary" aria-hidden>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-textTertiary">Step {index + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold text-textPrimary">{step.title}</h3>
                  <p className="mt-1 max-w-3xl text-sm leading-6 text-textSecondary">{step.body}</p>
                </div>
                <ArrowRight className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-textTertiary transition group-hover:translate-x-1 group-hover:text-primary sm:static sm:translate-y-0" aria-hidden />
              </Link>
            );
          })}
        </div>
      </section>

      <aside className="border-y border-border bg-surfaceSubtle px-5 py-5 text-sm leading-6 text-textSecondary">
        PesaRoute does not rank products, recommend providers, hold money, or execute investments.
      </aside>
    </div>
  );
}
