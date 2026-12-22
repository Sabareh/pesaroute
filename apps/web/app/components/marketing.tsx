import Link from "next/link";
import { Search } from "lucide-react";
import type { ReactNode } from "react";

import { BrandLogo } from "./BrandLogo";
import { StandaloneMobileNav } from "./StandaloneMobileNav";
import { SITE_NAV_ITEMS } from "./siteNavigation";

// Shared kit for standalone marketing/acquisition pages (/start, /mmf, /land, …).
// Server-renderable on purpose: no hooks, FAQ uses native <details>, so landers
// ship as static HTML with metadata. The fixed-light palette follows the
// Stripe-led product-infrastructure system defined in DESIGN.md.
export const M = {
  FONT: "var(--font-sans)",
  ACCENT: "#533AFD",
  BRIGHT: "#0C8A57",
  DEEP: "#1C1E54",
  CHARCOAL: "#0D253D",
  INK: "#0D253D",
  INK2: "#425466",
  INK3: "#697386",
  RED: "#C1121F",
  GOLD: "#F5A623",
  PAPER: "#F6F9FC"
} as const;

export const brandBtn =
  "pr-action inline-flex items-center justify-center gap-2 rounded-full bg-[#533AFD] font-semibold text-white transition-colors hover:bg-[#4434D4]";

export const outlineBtn =
  "pr-action inline-flex items-center justify-center gap-2.5 rounded-full border border-[#A8C3DE] bg-white font-semibold text-[#533AFD] transition-colors hover:border-[#533AFD]";

export const TRUST_ITEMS = [
  "No M-Pesa PIN",
  "No bank passwords",
  "We never hold or move money",
  "Use ranges if you prefer",
  "Reviewable data"
];

export function TrustStrip({ tone = "light" }: { tone?: "light" | "dark" }) {
  const color = tone === "dark" ? "rgba(255,255,255,0.8)" : "#3C4858";
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      {TRUST_ITEMS.map((t) => (
        <span key={t} className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={M.ACCENT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 3 5 6v5c0 4 3 7 7 9 4-2 7-5 7-9V6z" />
            <path d="m9.5 12 2 2 3.5-4" />
          </svg>
          {t}
        </span>
      ))}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[12.5px] font-semibold uppercase" style={{ color: M.ACCENT }}>
      {children}
    </p>
  );
}

export function Faq({ items }: { items: Array<[string, string]> }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map(([q, a], i) => (
        <details key={q} open={i === 0} className="group rounded-xl border border-[#E3E8EE] bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-[16px] text-[15px] font-medium [&::-webkit-details-marker]:hidden">
            {q}
            <span className="text-[18px] leading-none transition-transform group-open:rotate-45" style={{ color: M.INK3 }} aria-hidden>
              +
            </span>
          </summary>
          <p className="px-5 pb-[16px] text-[14px] leading-[1.6]" style={{ color: M.INK2 }}>
            {a}
          </p>
        </details>
      ))}
    </div>
  );
}

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: M.FONT, color: M.INK }}>
      <header className="sticky top-0 z-50 border-b border-[#E3E8EE] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-5 border-x border-[#E3E8EE] px-5 sm:px-8">
          <Link href="/" className="flex min-h-11 items-center" aria-label="PesaRoute home">
            <BrandLogo className="h-8 w-auto" priority />
          </Link>
          <nav className="mx-auto hidden h-full items-center gap-1 lg:flex" aria-label="Main">
            {SITE_NAV_ITEMS.map((item) => (
              <Link key={item.label} href={item.href} className="pr-site-nav-link inline-flex h-full min-h-11 items-center px-3 text-[14px] font-medium transition-colors hover:text-[#533AFD]" style={{ color: M.INK2 }}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/marketplace/products" aria-label="Search products" title="Search products" className="hidden h-11 w-11 items-center justify-center rounded-md border border-[#D7DEE7] text-[#425466] transition-colors hover:border-[#533AFD] hover:text-[#533AFD] sm:inline-flex">
              <Search className="h-[18px] w-[18px]" aria-hidden />
            </Link>
            <Link href="/learn" className={`${brandBtn} hidden whitespace-nowrap px-5 py-[11px] text-[14.5px] sm:inline-flex`}>
              Start free
            </Link>
          </div>
          <StandaloneMobileNav actions={[{ href: "/learn", label: "Start free", primary: true }]} />
        </div>
      </header>

      <main>{children}</main>

      <footer style={{ background: M.CHARCOAL, color: "rgba(255,255,255,0.72)" }}>
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-6 border-x border-white/10 px-5 pb-8 pt-12 sm:px-8">
          <span className="text-[18px] font-semibold">
            <span className="text-white">Pesa</span>
            <span style={{ color: M.BRIGHT }}>Route</span>
          </span>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13.5px]">
            {[
              ["Home", "/"],
              ["Methodology", "/methodology"],
              ["Sources", "/sources"],
              ["Privacy", "/privacy"],
              ["Disclaimers", "/disclaimers"],
              ["About", "/about"],
              ["Contact", "/contact"]
            ].map(([label, href]) => (
              <Link key={label} href={href} className="text-white/70 transition-colors hover:text-white">
                {label}
              </Link>
            ))}
          </div>
        </div>
        <div className="border-t border-white/[0.08]">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
            <p className="max-w-[720px] text-[12px] leading-[1.5] text-white/45">
              Educational only. PesaRoute does not hold money, give financial advice, or guarantee returns. Verify rates
              and terms with the provider or regulator before investing.
            </p>
            <p className="text-[12px] text-white/45">© 2026 PesaRoute · pesaroute.co.ke</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
