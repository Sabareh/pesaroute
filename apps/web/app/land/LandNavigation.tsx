"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const tabs = [
  { href: "/land", label: "Overview" },
  { href: "/land/explore", label: "Explore" },
  { href: "/land/compare", label: "Compare" },
  { href: "/land/checklist", label: "Due Diligence" }
];

export function LandNavigation() {
  const pathname = usePathname();
  const dueDiligence = pathname === "/land/checklist" || pathname === "/land/before-you-pay" || pathname.startsWith("/land/opportunities/");
  return (
    <div className="border-b border-border bg-surface">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        {pathname !== "/land" ? <Link href="/land" className="inline-flex min-h-11 items-center gap-2 text-sm text-textSecondary hover:text-primary"><ArrowLeft size={16} aria-hidden="true" />Land overview</Link> : null}
        <nav aria-label="Land navigation" className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.5fr)] gap-1 sm:flex sm:gap-6">
          {tabs.map(({ href, label }) => {
            const active = pathname === href || (href === "/land/checklist" && dueDiligence);
            return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-12 items-center justify-center border-b-2 py-3 text-center text-sm sm:px-2 ${active ? "border-primary font-semibold text-primary" : "border-transparent text-textSecondary hover:border-borderStrong hover:text-primary"}`}>{label}</Link>;
          })}
        </nav>
        {dueDiligence ? <nav aria-label="Due diligence navigation" className="flex flex-wrap gap-x-5 border-t border-border py-1">
          {[{ href: "/land/checklist", label: "Reference checklist" }, { href: "/land/before-you-pay", label: "Before paying a deposit" }].map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`inline-flex min-h-11 items-center text-sm ${pathname === href ? "font-semibold text-primary underline underline-offset-4" : "text-textSecondary hover:text-primary"}`}>{label}</Link>)}
        </nav> : null}
      </div>
    </div>
  );
}
