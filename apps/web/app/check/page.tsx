import { ArrowRight, Calculator, Map, ShieldAlert, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { ClaimChecker } from "./ClaimChecker";

const CHECKS = [
  {
    title: "Test a product assumption",
    body: "Change the amount, timeline, rate, and fees to see what drives the educational estimate.",
    href: "/simulate",
    icon: Calculator
  },
  {
    title: "Compare a plan under different conditions",
    body: "Use a virtual portfolio to inspect concentration and the assumptions behind a mixed plan.",
    href: "/simulate/virtual-portfolio",
    icon: SlidersHorizontal
  },
  {
    title: "Check a land decision before paying",
    body: "Work through ownership, documents, site evidence, professionals, and payment-stage checks.",
    href: "/land",
    icon: ShieldAlert
  },
  {
    title: "Inspect location evidence",
    body: "Use the land map as context, then verify every listing and claim independently.",
    href: "/land/explore",
    icon: Map
  }
];

export default function CheckCentrePage() {
  return (
    <div className="pr-page-container py-8">
      <header className="max-w-3xl border-b border-border pb-7">
        <h1 className="pr-page-title">Check the claim before it becomes your assumption.</h1>
        <p className="mt-4 text-base leading-7 text-textSecondary">
          Use deterministic tools and practical checklists to find what needs verification. A check reduces uncertainty; it does not guarantee an outcome.
        </p>
      </header>
      <ClaimChecker />
      <div className="mt-4 divide-y divide-border border-b border-border">
        {CHECKS.map((check) => {
          const Icon = check.icon;
          return (
            <Link key={check.title} href={check.href} className="group relative grid grid-cols-[48px_minmax(0,1fr)] gap-4 py-6 pr-8 sm:grid-cols-[48px_minmax(0,1fr)_24px] sm:items-center sm:pr-0">
              <div className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surfaceSubtle text-primary" aria-hidden>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-textPrimary">{check.title}</h2>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-textSecondary">{check.body}</p>
              </div>
              <ArrowRight className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-textTertiary transition group-hover:translate-x-1 group-hover:text-primary sm:static sm:translate-y-0" aria-hidden />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
