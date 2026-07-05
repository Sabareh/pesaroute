import Link from "next/link";
import type { ReactNode } from "react";

// Shared kit for standalone marketing/acquisition pages (/start, /mmf, /land, …).
// Server-renderable on purpose: no hooks, FAQ uses native <details>, so landers
// ship as static HTML with metadata. Palette = MaliPrime Kenya literals
// (fixed-light marketing surfaces, like the homepage).
export const M = {
  FONT: "'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  ACCENT: "#0C8A57",
  BRIGHT: "#0FA36B",
  DEEP: "#064E3B",
  CHARCOAL: "#0B1220",
  INK: "#0B1220",
  INK2: "#4D5A57",
  INK3: "#74807C",
  RED: "#C1121F",
  GOLD: "#C49A3A",
  PAPER: "#F8F7F2"
} as const;

export const brandBtn =
  "inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0C8A57] font-bold text-white transition-colors hover:bg-[#0A6E46]";

export const outlineBtn =
  "inline-flex items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] border-[rgba(11,18,32,0.16)] bg-white font-bold transition-colors hover:border-[rgba(11,18,32,0.32)]";

const NAV_LINKS: Array<[string, string]> = [
  ["Learn", "/learn"],
  ["Simulate", "/simulate"],
  ["Markets", "/marketplace"],
  ["Land", "/land"],
  ["Pricing", "/pricing"]
];

export const TRUST_ITEMS = [
  "No M-Pesa PIN",
  "No bank passwords",
  "We never hold or move money",
  "Use ranges if you prefer",
  "Source-linked data"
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
    <p className="text-[12.5px] font-bold uppercase tracking-[0.1em]" style={{ color: M.ACCENT }}>
      {children}
    </p>
  );
}

export function Faq({ items }: { items: Array<[string, string]> }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map(([q, a], i) => (
        <details key={q} open={i === 0} className="group rounded-[14px] border border-[rgba(11,18,32,0.1)] bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-[16px] text-[15px] font-bold [&::-webkit-details-marker]:hidden">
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
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      <header className="sticky top-0 z-50 border-b border-[rgba(11,18,32,0.08)] bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-5 px-5 sm:px-8">
          <Link href="/" className="flex items-center" aria-label="PesaRoute home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/pesaroute-logo.png?v=4" alt="PesaRoute" className="h-8 w-auto" />
          </Link>
          <nav className="ml-4 hidden items-center gap-[26px] lg:flex" aria-label="Main">
            {NAV_LINKS.map(([label, href]) => (
              <Link key={label} href={href} className="text-[14.5px] font-semibold transition-colors hover:text-[#0C8A57]" style={{ color: "#3C4858" }}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto">
            <Link href="/learn" className={`${brandBtn} whitespace-nowrap px-5 py-[11px] text-[14.5px]`}>
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer style={{ background: M.CHARCOAL, color: "rgba(255,255,255,0.72)" }}>
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-5 pb-8 pt-12 sm:px-8">
          <span className="text-[18px] font-extrabold tracking-[-0.02em]">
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
