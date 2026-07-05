"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  FileText,
  Landmark,
  LineChart,
  Lock,
  MapPin,
  NotebookPen,
  ShieldCheck,
  Sprout,
  Users
} from "lucide-react";

import { useAuth } from "../lib/auth";
import { SignInModal } from "../learn/ui";

// The homepage marketing surface — fixed-light (AppFrame is suppressed on "/"),
// rendered as a client island under the server page.tsx that owns metadata.
// Palette: MaliPrime Kenya literals (docs/pesaroute-kenyan-design-direction.md).
// Copy rules: docs/homepage-redesign-plan.md + conversion-psychology-plan.md.
const FONT = "'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const ACCENT = "#0C8A57"; // Kenya Green (CTAs, links, active)
const BRIGHT = "#0FA36B"; // bright green (rings/badges, non-text)
const DEEP = "#064E3B"; // deep green bands
const CHARCOAL = "#0B1220"; // authority chrome
const INK = "#0B1220";
const INK2 = "#4D5A57";
const INK3 = "#74807C";
const RED = "#C1121F"; // risk only
const GOLD = "#C49A3A"; // Premium/Verified only
const PAPER = "#F8F7F2";

const NAV_LINKS: Array<[string, string, boolean]> = [
  ["Learn", "/learn", true],
  ["Simulate", "/simulate", false],
  ["Markets", "/marketplace", true],
  ["Land", "/land-decision-safety", false],
  ["Pricing", "/pricing", false]
];

const AMOUNT_RANGES: Array<{ id: string; label: string }> = [
  { id: "1k-5k", label: "KES 1k – 5k" },
  { id: "5k-20k", label: "KES 5k – 20k" },
  { id: "20k-100k", label: "KES 20k – 100k" },
  { id: "100k-500k", label: "KES 100k – 500k" },
  { id: "500k-plus", label: "KES 500k+" },
  { id: "private", label: "Prefer not to say" }
];

const TRUST_ITEMS = [
  "No M-Pesa PIN",
  "No bank passwords",
  "We never hold or move money",
  "Use ranges if you prefer",
  "Source-linked data",
  "Verified professionals"
];

const PROBLEMS: Array<[string, string]> = [
  ["30+ MMF providers", "with different fees, minimums, and net returns."],
  ["SACCO shares vs deposits", "and guarantor risk most members never priced in."],
  ["T-bills pay well", "but DhowCSD and discount pricing feel technical."],
  ["Land deals go wrong", "and a deposit is not a place to learn by mistake."],
  ["US stocks look attractive", "but the route from Kenya is foggy."],
  ["Influencers disagree", "loudly, and none of them know your situation."]
];

const LOOP: Array<{ num: string; title: string; body: string; href: string | null }> = [
  { num: "1", title: "Learn", body: "Plain-language, Kenya-specific lessons on the product in front of you.", href: "/learn" },
  { num: "2", title: "Practice", body: "Scenarios and self-checks — no real money involved.", href: "/learn/practice" },
  { num: "3", title: "Simulate", body: "Your amount, real product data, net of fees and tax.", href: "/simulate" },
  { num: "4", title: "Journal", body: "Save the decision and the reasons — privately, ranges welcome.", href: null },
  { num: "5", title: "Review", body: "When it's serious, get verified professional eyes on your plan.", href: "/marketplace/brief" }
];

const SEGMENTS: Array<{ Icon: typeof Sprout; title: string; hook: string; amount: string; href: string }> = [
  { Icon: Sprout, title: "First salary", hook: "“I have my first salary. I don't want to waste it.”", amount: "Start from KES 5,000", href: "/simulate" },
  { Icon: Users, title: "Chama", hook: "“Our group wants structure, due diligence, and accountability.”", amount: "Simulate KES 500,000 together", href: "/marketplace/compare" },
  { Icon: Landmark, title: "SACCO member", hook: "“Deposits, shares, dividends, guarantor risk — explained.”", amount: "Understand your KES 50,000", href: "/marketplace/products" },
  { Icon: MapPin, title: "Land buyer", hook: "“Before I send a deposit, what should I verify?”", amount: "Check before KES 300,000 moves", href: "/land-decision-safety" },
  { Icon: LineChart, title: "Diaspora", hook: "“I want to invest back home without being conned.”", amount: "Verify from anywhere", href: "/land/before-you-pay" },
  { Icon: BookOpen, title: "Student", hook: "“I want to understand money before I make mistakes.”", amount: "Learn free from KES 0", href: "/learn" }
];

const CATEGORIES: Array<[string, string]> = [
  ["Money Market Funds", "/marketplace/products"],
  ["Treasury Bills", "/marketplace/products"],
  ["Treasury Bonds", "/marketplace/products"],
  ["SACCOs", "/marketplace/products"],
  ["Chamas", "/marketplace/compare"],
  ["NSE Stocks", "/marketplace/products"],
  ["US Stocks & ETFs", "/marketplace/products"],
  ["Land", "/land-decision-safety"],
  ["REITs", "/marketplace/products"],
  ["Fixed Deposits", "/marketplace/products"],
  ["Pensions", "/marketplace/products"],
  ["Crypto Risk Education", "/learn"]
];

// Sample comparison used in the hero + simulator showcase. Deliberately labelled
// Sample — honest placeholder until wired to the live marketplace rates feed.
const SAMPLE_ROWS: Array<{ name: string; kind: string; value: string; fresh: boolean }> = [
  { name: "Etica MMF", kind: "Money Market Fund", value: "KES 53,940", fresh: true },
  { name: "Stanbic MMF", kind: "Money Market Fund", value: "KES 53,420", fresh: true },
  { name: "91-Day T-Bill", kind: "Treasury Bill", value: "KES 54,110", fresh: true }
];

const TRACKS: Array<[string, string]> = [
  ["Money Foundations", "8 lessons"],
  ["Money Market Funds", "7 lessons"],
  ["Treasury Bills", "6 lessons"],
  ["SACCO Smart Member", "8 lessons"],
  ["Land Due Diligence", "9 lessons"],
  ["Global Investing from Kenya", "7 lessons"],
  ["Scam Defense", "6 lessons"],
  ["First Salary Money Plan", "6 lessons"]
];

const PRO_CATEGORIES = ["Investment advisers", "Tax professionals", "SACCO & chama specialists", "Land lawyers", "Diaspora advisers"];

const LAND_CHECKS = ["Title search at the registry", "Seller identity & history verification", "Licensed surveyor confirmation", "Lawyer-reviewed sale agreement", "Staged payments — never everything up front"];

const PLEDGES = [
  "We never ask for your M-Pesa PIN.",
  "We never ask for bank passwords.",
  "We never ask for broker credentials.",
  "Use ranges instead of exact amounts.",
  "You control what professionals see.",
  "We never hold or execute investments."
];

const FOOTER_COLS: Array<{ title: string; links: Array<[string, string]> }> = [
  { title: "Product", links: [["Learn", "/learn"], ["Simulate", "/simulate"], ["Marketplace", "/marketplace"], ["Land safety", "/land"], ["Pricing", "/pricing"]] },
  { title: "Company", links: [["About", "/about"], ["Advertise", "/advertise"], ["For professionals", "/professional"], ["Methodology", "/methodology"], ["Sources", "/sources"], ["Contact", "/contact"]] },
  { title: "Legal", links: [["Terms", "/terms"], ["Privacy", "/privacy"], ["Disclaimers", "/disclaimers"], ["Data freshness", "/data-freshness"]] }
];

function BrandMark({ routeColor, dotFill }: { routeColor: string; dotFill: string }) {
  return (
    <svg width="32" height="37" viewBox="0 0 52 60" fill="none" aria-hidden>
      <path d="M26 4 L46 11 V30 C46 44 37 53 26 56 C15 53 6 44 6 30 V11 Z" fill="none" stroke={ACCENT} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M19 47 C19 39.5 33 40 33 31 C33 23.5 20 24.5 22.5 16.5" fill="none" stroke={routeColor} strokeWidth="6.6" strokeLinecap="round" />
      <path d="M14.5 49 L23 49 L21 41 L16.5 41 Z" fill={routeColor} />
      <circle cx="30.5" cy="15" r="4.6" fill={dotFill} stroke={ACCENT} strokeWidth="2.4" />
    </svg>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[12.5px] font-bold uppercase tracking-[0.1em]" style={{ color: ACCENT }}>
      {children}
    </p>
  );
}

function FreshDot() {
  return <span className="inline-block h-2 w-2 rounded-full" style={{ background: BRIGHT }} aria-hidden />;
}

export function HomeLanding() {
  const { ready, isAuthenticated } = useAuth();
  const [signInOpen, setSignInOpen] = useState(false);
  const [range, setRange] = useState("5k-20k");

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(".pr-reveal"));
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const brandBtn =
    "inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0C8A57] font-bold text-white transition-colors hover:bg-[#0A6E46]";
  const startHref = `/marketplace/finder?range=${range}`;

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: FONT, color: INK }}>
      {/* Manrope — runtime load, graceful system-stack fallback. */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      {/* ===================== NAV ===================== */}
      <header className="sticky top-0 z-50 border-b border-[rgba(11,18,32,0.08)] bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-5 px-5 sm:px-8">
          <Link href="/" className="flex items-center" aria-label="PesaRoute home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/pesaroute-logo.png?v=4" alt="PesaRoute" className="h-8 w-auto" />
          </Link>
          <nav className="ml-4 hidden items-center gap-[26px] lg:flex" aria-label="Main">
            {NAV_LINKS.map(([label, href, caret]) => (
              <Link key={label} href={href} className="inline-flex items-center gap-1 text-[14.5px] font-semibold transition-colors hover:text-[#0C8A57]" style={{ color: "#3C4858" }}>
                {label}
                {caret ? <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden /> : null}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4">
            {ready && isAuthenticated ? (
              <Link href="/learn" className={`${brandBtn} px-5 py-[11px] text-[14.5px]`}>
                Go to dashboard
              </Link>
            ) : (
              <>
                <button type="button" onClick={() => setSignInOpen(true)} className="whitespace-nowrap text-[14.5px] font-bold transition-colors hover:text-[#0C8A57]" style={{ color: INK }}>
                  Log in
                </button>
                <Link href="/learn" className={`${brandBtn} whitespace-nowrap px-5 py-[11px] text-[14.5px]`}>
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ===================== 1 · HERO ===================== */}
      <section style={{ background: `linear-gradient(180deg,${PAPER} 0%,#fff 78%)` }}>
        <div className="mx-auto grid max-w-[1200px] items-start gap-10 px-5 pb-16 pt-[54px] sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:pt-[66px]">
          <div>
            <span className="pr-anim inline-flex items-center gap-2 rounded-full px-3.5 py-[7px] text-[12.5px] font-bold uppercase tracking-[0.04em]" style={{ color: ACCENT, background: "rgba(12,138,87,0.10)" }}>
              <span lang="sw">Jifunze kwanza.</span> Kenya-first
            </span>
            <h1 className="pr-anim pr-anim-d1 mt-5 text-[38px] font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-[52px]">
              Before you invest,
              <br />
              <span style={{ color: ACCENT }}>understand the route.</span>
            </h1>
            <p className="pr-anim pr-anim-d2 mt-5 max-w-[520px] text-[16.5px] leading-[1.6]" style={{ color: INK2 }}>
              PesaRoute helps Kenyans learn, compare, simulate, journal, and get verified guidance before moving money
              into MMFs, SACCOs, Treasury bills, stocks, land, chamas, and global investments.
            </p>

            {/* amount-first picker — the signature entry */}
            <div className="pr-anim pr-anim-d3 mt-7">
              <p className="text-[13px] font-bold" style={{ color: INK2 }}>
                How much are you working with?
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Amount range">
                {AMOUNT_RANGES.map((r) => {
                  const on = range === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRange(r.id)}
                      aria-pressed={on}
                      className="rounded-full border px-3.5 py-2 text-[13.5px] font-bold transition-colors"
                      style={on ? { color: "#fff", background: ACCENT, borderColor: ACCENT } : { color: INK2, background: "#fff", borderColor: "rgba(11,18,32,0.14)" }}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3.5">
                <Link href={startHref} className={`${brandBtn} px-[26px] py-[15px] text-[16px]`}>
                  Start with my amount <ArrowRight className="h-[18px] w-[18px]" aria-hidden />
                </Link>
                <Link
                  href="/marketplace/products"
                  className="inline-flex items-center gap-2.5 rounded-[10px] border-[1.5px] border-[rgba(11,18,32,0.16)] bg-white px-[22px] py-[15px] text-[16px] font-bold transition-colors hover:border-[rgba(11,18,32,0.32)]"
                  style={{ color: INK }}
                >
                  Explore investment products
                </Link>
              </div>
            </div>

            {/* trust strip */}
            <div className="pr-anim pr-anim-d4 mt-7 flex flex-wrap gap-x-5 gap-y-2">
              {TRUST_ITEMS.map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: "#3C4858" }}>
                  <ShieldCheck className="h-[15px] w-[15px]" style={{ color: ACCENT }} aria-hidden />
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* hero visual — honest, Sample-labelled comparison */}
          <div className="pr-anim-card pr-card-hover rounded-[20px] border border-[rgba(11,18,32,0.08)] bg-white p-6 shadow-[0_24px_60px_rgba(11,18,32,0.10)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[15px] font-bold">MMFs vs 91-Day T-Bill</p>
                <p className="mt-[3px] text-[12.5px]" style={{ color: INK3 }}>
                  KES 50,000 · 12 months · net of fees & tax
                </p>
              </div>
              <span className="rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.04em]" style={{ color: INK3, background: "rgba(11,18,32,0.06)" }}>
                Sample
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              {SAMPLE_ROWS.map((row, i) => (
                <div key={row.name} className="flex items-center justify-between rounded-[12px] border border-[rgba(11,18,32,0.08)] px-3.5 py-3" style={i === 2 ? { background: "rgba(12,138,87,0.05)" } : undefined}>
                  <div>
                    <p className="text-[14px] font-bold">{row.name}</p>
                    <p className="text-[11.5px]" style={{ color: INK3 }}>
                      {row.kind}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[15px] font-extrabold" style={{ color: i === 2 ? ACCENT : INK }}>
                      {row.value}
                    </p>
                    <p className="flex items-center justify-end gap-1 text-[10.5px]" style={{ color: INK3 }}>
                      <FreshDot /> fresh · sourced
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-[rgba(11,18,32,0.08)] pt-3.5">
              <p className="text-[11.5px] leading-[1.5]" style={{ color: INK3 }}>
                Educational estimate — not advice. Rates from provider fact sheets & CBK; verify with the provider before
                investing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== 2 · PROBLEM ===================== */}
      <section className="border-y border-[rgba(11,18,32,0.07)] bg-white">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-[76px] sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="pr-reveal">
            <Eyebrow>The honest problem</Eyebrow>
            <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">
              Kenya has more investment options than ever. Deciding is still the hard part.
            </h2>
            <div className="mt-7 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {PROBLEMS.map(([lead, rest]) => (
                <p key={lead} className="text-[14.5px] leading-[1.55]" style={{ color: INK2 }}>
                  <span className="font-bold" style={{ color: INK }}>
                    {lead}
                  </span>{" "}
                  {rest}
                </p>
              ))}
            </div>
          </div>
          {/* the only red on this page — educational, not panic */}
          <div className="pr-reveal self-center rounded-[18px] border p-6" style={{ borderColor: "rgba(193,18,31,0.25)", background: "rgba(193,18,31,0.04)" }}>
            <p className="text-[12.5px] font-bold uppercase tracking-[0.08em]" style={{ color: RED }}>
              The cost of guessing
            </p>
            <ul className="mt-3.5 flex flex-col gap-3 text-[14px] leading-[1.55]" style={{ color: INK2 }}>
              <li>A wrong land deposit can erase years of savings.</li>
              <li>Unclear SACCO terms can lock money you&rsquo;ll need.</li>
              <li>Rates move &mdash; yesterday&rsquo;s screenshot is not today&rsquo;s rate.</li>
            </ul>
            <p className="mt-4 text-[14px] font-bold" style={{ color: INK }}>
              Spend KES 300 on clarity before risking KES 30,000.
            </p>
          </div>
        </div>
      </section>

      {/* ===================== 3 · THE LOOP ===================== */}
      <section className="mx-auto max-w-[1200px] px-5 py-[80px] sm:px-8">
        <div className="pr-reveal mx-auto max-w-[620px] text-center">
          <Eyebrow>How PesaRoute works</Eyebrow>
          <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">One route, five steps.</h2>
          <p className="mt-3 text-[15.5px] leading-[1.6]" style={{ color: INK2 }}>
            Others give you a table, a calculator, or a course. PesaRoute walks the whole decision with you.
          </p>
        </div>
        <div className="pr-reveal mt-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {LOOP.map((step, i) => {
            const card = (
              <div className="relative h-full rounded-[16px] border border-[rgba(11,18,32,0.1)] bg-white p-5 transition-colors hover:border-[rgba(12,138,87,0.45)]">
                {i < LOOP.length - 1 ? <span className="absolute -right-[13px] top-1/2 hidden h-[2px] w-[22px] lg:block" style={{ background: "rgba(12,138,87,0.35)" }} aria-hidden /> : null}
                <span className="flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-extrabold" style={{ color: ACCENT, background: "rgba(12,138,87,0.10)" }}>
                  {step.num}
                </span>
                <h3 className="mt-3 text-[16px] font-bold">{step.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-[1.5]" style={{ color: INK2 }}>
                  {step.body}
                </p>
              </div>
            );
            return step.href ? (
              <Link key={step.num} href={step.href} className="block h-full">
                {card}
              </Link>
            ) : (
              <div key={step.num}>{card}</div>
            );
          })}
        </div>
      </section>

      {/* ===================== 4 · SEGMENT DOORS ===================== */}
      <section className="border-t border-[rgba(11,18,32,0.07)]" style={{ background: PAPER }}>
        <div className="mx-auto max-w-[1200px] px-5 py-[80px] sm:px-8">
          <div className="pr-reveal flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow>Built for your situation</Eyebrow>
              <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">Whatever the money moment, start where you are.</h2>
            </div>
          </div>
          <div className="pr-reveal mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SEGMENTS.map(({ Icon, title, hook, amount, href }) => (
              <Link key={title} href={href} className="pr-card-hover group flex flex-col rounded-[18px] border border-[rgba(11,18,32,0.1)] bg-white p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-[12px]" style={{ background: "rgba(12,138,87,0.10)", color: ACCENT }}>
                  <Icon className="h-[22px] w-[22px]" aria-hidden />
                </span>
                <h3 className="mt-4 text-[17px] font-bold">{title}</h3>
                <p className="mt-1.5 flex-1 text-[13.5px] italic leading-[1.55]" style={{ color: INK2 }}>
                  {hook}
                </p>
                <p className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold" style={{ color: ACCENT }}>
                  {amount} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== 5 · CATEGORIES ===================== */}
      <section className="mx-auto max-w-[1200px] px-5 py-[72px] sm:px-8">
        <div className="pr-reveal flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>The products Kenyans actually use</Eyebrow>
            <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">Learn and simulate, category by category.</h2>
          </div>
          <Link href="/marketplace/products" className="text-[14.5px] font-bold transition-opacity hover:opacity-80" style={{ color: ACCENT }}>
            Explore all products →
          </Link>
        </div>
        <div className="pr-reveal mt-8 flex flex-wrap gap-2.5">
          {CATEGORIES.map(([label, href]) => (
            <Link key={label} href={href} className="rounded-full border border-[rgba(11,18,32,0.12)] bg-white px-4 py-2.5 text-[13.5px] font-bold transition-colors hover:border-[#0C8A57] hover:text-[#0C8A57]" style={{ color: INK2 }}>
              {label}
            </Link>
          ))}
        </div>
      </section>

      {/* ===================== 6 · SIMULATOR ===================== */}
      <section className="border-t border-[rgba(11,18,32,0.07)]" style={{ background: PAPER }}>
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 py-[80px] sm:px-8 lg:grid-cols-2 lg:gap-14">
          <div className="pr-reveal">
            <Eyebrow>Simulate</Eyebrow>
            <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">Practise with your amount before risking real money.</h2>
            <p className="mt-4 max-w-[460px] text-[15.5px] leading-[1.6]" style={{ color: INK2 }}>
              Product-specific simulations with net-after-tax results, per-product freshness labels, and the source named
              on every rate. We never pick a “best” — you see the same honest numbers for every product.
            </p>
            <Link href="/marketplace/compare" className={`${brandBtn} mt-6 px-6 py-[13px] text-[15px]`}>
              Run my own comparison <ArrowRight className="h-[17px] w-[17px]" aria-hidden />
            </Link>
          </div>
          <div className="pr-reveal rounded-[20px] border border-[rgba(11,18,32,0.08)] bg-white p-6 shadow-[0_16px_40px_rgba(11,18,32,0.08)]">
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-bold">Net value after 12 months · KES 50,000</p>
              <span className="rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase" style={{ color: INK3, background: "rgba(11,18,32,0.06)" }}>
                Sample
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {SAMPLE_ROWS.map((row) => {
                const pct = row.name === "91-Day T-Bill" ? 100 : row.name === "Etica MMF" ? 96 : 88;
                return (
                  <div key={row.name}>
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-bold">{row.name}</span>
                      <span className="font-extrabold" style={{ color: INK }}>
                        {row.value}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full" style={{ background: "rgba(11,18,32,0.06)" }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${BRIGHT}, ${ACCENT})` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-[11.5px]" style={{ color: INK3 }}>
              Educational estimate — not advice · Verify with the provider or regulator.
            </p>
          </div>
        </div>
      </section>

      {/* ===================== 7 · LEARNING ===================== */}
      <section className="mx-auto max-w-[1200px] px-5 py-[80px] sm:px-8">
        <div className="pr-reveal flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Learn</Eyebrow>
            <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">Structured learning for Kenyan money decisions.</h2>
          </div>
          <p className="max-w-[360px] text-[14px] leading-[1.55]" style={{ color: INK2 }}>
            Short tracks, real scenarios, XP and streaks for progress.{" "}
            <span className="font-bold" style={{ color: INK }}>
              Learning is gamified. Investment returns never are.
            </span>
          </p>
        </div>
        <div className="pr-reveal mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRACKS.map(([title, meta]) => (
            <Link key={title} href="/learn" className="pr-card-hover rounded-[16px] border border-[rgba(11,18,32,0.1)] bg-white p-5">
              <BookOpen className="h-5 w-5" style={{ color: ACCENT }} aria-hidden />
              <h3 className="mt-3 text-[15px] font-bold leading-snug">{title}</h3>
              <p className="mt-1 text-[12px]" style={{ color: INK3 }}>
                {meta} · free to start
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ===================== 8 · JOURNAL ===================== */}
      <section className="border-t border-[rgba(11,18,32,0.07)] bg-white">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 py-[80px] sm:px-8 lg:grid-cols-2 lg:gap-14">
          <div className="pr-reveal order-2 rounded-[20px] border border-[rgba(11,18,32,0.1)] bg-white p-6 shadow-[0_16px_40px_rgba(11,18,32,0.07)] lg:order-1">
            <div className="flex items-center gap-2.5">
              <NotebookPen className="h-5 w-5" style={{ color: ACCENT }} aria-hidden />
              <p className="text-[14px] font-bold">Decision · 14 Mar 2026</p>
              <span className="ml-auto rounded-full px-2.5 py-1 text-[10.5px] font-bold" style={{ color: ACCENT, background: "rgba(12,138,87,0.10)" }}>
                Private
              </span>
            </div>
            <p className="mt-3.5 text-[15px] font-bold">Moved emergency fund to an MMF</p>
            <p className="mt-1 text-[13px]" style={{ color: INK2 }}>
              Amount: <span className="font-bold">KES 20k – 100k</span> (range mode)
            </p>
            <p className="mt-2.5 rounded-[12px] p-3.5 text-[13px] leading-[1.6]" style={{ background: PAPER, color: INK2 }}>
              “Chose net yield over the highest gross number. Withdrawal is 2–3 days which fits an emergency fund. Review
              when the CBK rate changes.”
            </p>
            <p className="mt-3 text-[12px] font-semibold" style={{ color: INK3 }}>
              ⏰ Review reminder · 14 Jun 2026
            </p>
          </div>
          <div className="pr-reveal order-1 lg:order-2">
            <Eyebrow>Journal</Eyebrow>
            <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">Remember why you made every money decision.</h2>
            <p className="mt-4 max-w-[460px] text-[15.5px] leading-[1.6]" style={{ color: INK2 }}>
              Private by default. Ranges welcome. Your reasoning, your review reminders — yours alone until you choose to
              share with a professional.
            </p>
          </div>
        </div>
      </section>

      {/* ===================== 9 · PROFESSIONAL REVIEW ===================== */}
      <section className="border-t border-[rgba(11,18,32,0.07)]" style={{ background: PAPER }}>
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 py-[80px] sm:px-8 lg:grid-cols-2 lg:gap-14">
          <div className="pr-reveal">
            <Eyebrow>When it&rsquo;s serious</Eyebrow>
            <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">Get verified guidance before the big decision.</h2>
            <p className="mt-4 max-w-[470px] text-[15.5px] leading-[1.6]" style={{ color: INK2 }}>
              Verified professionals — shown with their license category, never ranked as “best”. They see only what you
              explicitly grant, and access expires automatically.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {PRO_CATEGORIES.map((c) => (
                <span key={c} className="rounded-full border border-[rgba(11,18,32,0.12)] bg-white px-3.5 py-2 text-[12.5px] font-bold" style={{ color: INK2 }}>
                  {c}
                </span>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link href="/marketplace/brief" className={`${brandBtn} px-6 py-[13px] text-[15px]`}>
                Request professional review
              </Link>
              <Link href="/professional" className="text-[14px] font-bold transition-opacity hover:opacity-80" style={{ color: ACCENT }}>
                Are you a professional? →
              </Link>
            </div>
          </div>
          <div className="pr-reveal rounded-[20px] border border-[rgba(11,18,32,0.1)] bg-white p-6 shadow-[0_16px_40px_rgba(11,18,32,0.07)]">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full text-[15px] font-extrabold" style={{ background: "rgba(12,138,87,0.10)", color: ACCENT }}>
                WM
              </span>
              <div>
                <p className="flex items-center gap-1.5 text-[15px] font-bold">
                  Wanjiku M. <BadgeCheck className="h-4 w-4" style={{ color: GOLD }} aria-hidden />
                </p>
                <p className="text-[12px]" style={{ color: INK3 }}>
                  CMA-licensed investment adviser
                </p>
              </div>
              <span className="ml-auto rounded-full px-2.5 py-1 text-[10.5px] font-extrabold uppercase" style={{ color: GOLD, background: "rgba(196,154,58,0.12)" }}>
                Verified
              </span>
            </div>
            <div className="mt-4 rounded-[12px] p-3.5" style={{ background: PAPER }}>
              <p className="text-[12px] font-bold" style={{ color: INK2 }}>
                Scoped access you granted
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {["Goals", "Amount range", "Journal entry #12"].map((s) => (
                  <span key={s} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold" style={{ color: ACCENT }}>
                    {s} ✓
                  </span>
                ))}
                {["Exact balances", "Contacts"].map((s) => (
                  <span key={s} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold line-through" style={{ color: INK3 }}>
                    {s}
                  </span>
                ))}
              </div>
              <p className="mt-2.5 text-[11px]" style={{ color: INK3 }}>
                Access expires automatically · revoke anytime
              </p>
            </div>
            <p className="mt-3.5 text-[11.5px]" style={{ color: INK3 }}>
              Illustration of scoped sharing — professionals are real and verified; this profile is a sample.
            </p>
          </div>
        </div>
      </section>

      {/* ===================== 10 · LAND ===================== */}
      <section className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 py-[80px] sm:px-8 lg:grid-cols-2 lg:gap-14">
        <div className="pr-reveal">
          <Eyebrow>Land Decision Safety</Eyebrow>
          <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">Before you pay a land deposit, check the route.</h2>
          <p className="mt-4 max-w-[470px] text-[15.5px] leading-[1.6]" style={{ color: INK2 }}>
            A due-diligence workflow built for Kenyan land reality — plus county-level market data and an honest land vs
            MMF vs T-bill comparison.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link href="/land/checklist" className={`${brandBtn} px-6 py-[13px] text-[15px]`}>
              Open the land checklist
            </Link>
            <Link href="/land/explore" className="text-[14px] font-bold transition-opacity hover:opacity-80" style={{ color: ACCENT }}>
              Explore county land data →
            </Link>
          </div>
        </div>
        <div className="pr-reveal rounded-[20px] border border-[rgba(11,18,32,0.1)] bg-white p-6 shadow-[0_16px_40px_rgba(11,18,32,0.07)]">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5" style={{ color: ACCENT }} aria-hidden />
            <p className="text-[14px] font-bold">Before-you-pay checklist</p>
          </div>
          <ul className="mt-4 flex flex-col gap-3">
            {LAND_CHECKS.map((c) => (
              <li key={c} className="flex items-start gap-2.5 text-[13.5px] leading-[1.5]" style={{ color: INK2 }}>
                <CheckCircle2 className="mt-0.5 h-[17px] w-[17px] flex-none" style={{ color: ACCENT }} aria-hidden />
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-[rgba(11,18,32,0.08)] pt-3.5 text-[12px]" style={{ color: INK3 }}>
            Professional handoff built in: land lawyers & licensed surveyors, verified.
          </p>
        </div>
      </section>

      {/* ===================== 11 · PRIVACY PLEDGE (charcoal band) ===================== */}
      <section style={{ background: CHARCOAL }}>
        <div className="pr-reveal mx-auto max-w-[1200px] px-5 py-[70px] sm:px-8">
          <div className="max-w-[620px]">
            <p className="text-[12.5px] font-bold uppercase tracking-[0.16em] text-white/50">Privacy pledge</p>
            <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.03em] text-white sm:text-[38px]">
              Plan privately. Share only when ready<span style={{ color: BRIGHT }}>.</span>
            </h2>
          </div>
          <div className="mt-8 grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {PLEDGES.map((p) => (
              <p key={p} className="flex items-start gap-2.5 text-[14.5px] font-semibold leading-[1.5] text-white/85">
                <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] flex-none" style={{ color: BRIGHT }} aria-hidden />
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== 12 · PROOF (honest) ===================== */}
      <section className="mx-auto max-w-[1200px] px-5 py-[76px] sm:px-8">
        <div className="pr-reveal mx-auto max-w-[620px] text-center">
          <Eyebrow>Why trust the numbers</Eyebrow>
          <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">Built in the open, sourced on purpose.</h2>
        </div>
        <div className="pr-reveal mt-9 grid gap-5 md:grid-cols-3">
          {[
            { Icon: FileText, title: "Source-linked data", body: "Rates come from CBK publications, provider fact sheets, and official filings — the source is named on every number." },
            { Icon: LineChart, title: "Freshness labels", body: "Every rate carries a freshness stamp. When data ages, we say so instead of pretending." },
            { Icon: Lock, title: "No conflicts", body: "We don't hold money, execute trades, or take commissions on your choices — so nothing bends the numbers." }
          ].map(({ Icon, title, body }) => (
            <div key={title} className="rounded-[18px] border border-[rgba(11,18,32,0.1)] bg-white p-6">
              <Icon className="h-6 w-6" style={{ color: ACCENT }} aria-hidden />
              <h3 className="mt-4 text-[16px] font-bold">{title}</h3>
              <p className="mt-2 text-[13.5px] leading-[1.55]" style={{ color: INK2 }}>
                {body}
              </p>
            </div>
          ))}
        </div>
        <p className="pr-reveal mx-auto mt-7 max-w-[560px] text-center text-[13px] leading-[1.6]" style={{ color: INK3 }}>
          PesaRoute is in private beta with early Kenyan users. Real testimonials will appear here as users consent — we
          will never fake them.
        </p>
      </section>

      {/* ===================== 13 · PRICING TEASER ===================== */}
      <section className="border-t border-[rgba(11,18,32,0.07)]" style={{ background: PAPER }}>
        <div className="mx-auto max-w-[1200px] px-5 py-[80px] sm:px-8">
          <div className="pr-reveal mx-auto max-w-[620px] text-center">
            <Eyebrow>Pricing</Eyebrow>
            <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.025em] sm:text-[36px]">Free to learn. Premium when you&rsquo;re deciding.</h2>
            <p className="mt-3 text-[15px] font-bold" style={{ color: INK }}>
              Spend less than a lunch before you risk a salary.
            </p>
          </div>
          <div className="pr-reveal mx-auto mt-9 grid max-w-[860px] gap-5 md:grid-cols-2">
            <div className="rounded-[18px] border border-[rgba(11,18,32,0.1)] bg-white p-7">
              <p className="text-[15px] font-extrabold">Free</p>
              <ul className="mt-4 flex flex-col gap-2.5 text-[14px]" style={{ color: INK2 }}>
                {["Basic learning tracks", "Browse every product", "Limited simulations", "Scam checker"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" style={{ color: ACCENT }} aria-hidden /> {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative rounded-[18px] border-2 bg-white p-7" style={{ borderColor: "rgba(196,154,58,0.55)" }}>
              <span className="absolute -top-3 left-6 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.05em] text-white" style={{ background: GOLD }}>
                Premium
              </span>
              <p className="text-[15px] font-extrabold">Premium</p>
              <ul className="mt-4 flex flex-col gap-2.5 text-[14px]" style={{ color: INK2 }}>
                {["Unlimited simulations", "Advanced tracks & checklists", "Private journal + review reminders", "Watchlists & professional review prep"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" style={{ color: ACCENT }} aria-hidden /> {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="pr-reveal mt-8 text-center">
            <Link href="/pricing" className={`${brandBtn} px-7 py-[14px] text-[15.5px]`}>
              See full pricing
            </Link>
          </div>
        </div>
      </section>

      {/* ===================== 14 · FINAL CTA ===================== */}
      <section style={{ background: DEEP }}>
        <div className="pr-reveal mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-[30px] px-5 py-[58px] sm:px-8">
          <div>
            <h2 className="text-[28px] font-extrabold tracking-[-0.025em] text-white sm:text-[34px]">Start before you send money.</h2>
            <p className="mt-2.5 max-w-[520px] text-[15.5px] leading-[1.6] text-white/80">
              No PINs, no pressure, nothing to lose — just a clearer route for your next money decision.
            </p>
          </div>
          <Link href={startHref} className="rounded-[10px] bg-white px-[26px] py-[15px] text-[16px] font-bold transition-colors hover:bg-white/90" style={{ color: DEEP }}>
            Start with my amount
          </Link>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer style={{ background: CHARCOAL, color: "rgba(255,255,255,0.72)" }}>
        <div className="mx-auto grid max-w-[1200px] gap-9 px-5 pb-10 pt-16 sm:px-8 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <BrandMark routeColor="#fff" dotFill={CHARCOAL} />
              <span className="text-[19px] font-extrabold tracking-[-0.02em]">
                <span className="text-white">Pesa</span>
                <span style={{ color: BRIGHT }}>Route</span>
              </span>
            </div>
            <p className="mt-4 max-w-[300px] text-[13.5px] leading-[1.6] text-white/55">
              The guided money-decision platform for Kenya — learn, compare, simulate, journal, and get verified guidance
              before money moves.
            </p>
            <p className="mt-[18px] text-[12.5px] font-semibold tracking-[0.04em] text-white/40">LEARN. SIMULATE. INVEST BETTER.</p>
          </div>
          {FOOTER_COLS.map((col) => (
            <div key={col.title}>
              <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-white/45">{col.title}</p>
              <div className="mt-4 flex flex-col gap-[11px] text-[14px]">
                {col.links.map(([label, href]) => (
                  <Link key={label} href={href} className="w-fit text-white/72 transition-colors hover:text-white">
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-white/[0.08]">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-[22px] sm:px-8">
            <p className="max-w-[680px] text-[12.5px] leading-[1.5] text-white/45">
              Educational only. PesaRoute does not hold money, give financial advice, or guarantee returns. Always verify
              rates and terms with the provider or regulator before investing.
            </p>
            <p className="text-[12.5px] text-white/45">© 2026 PesaRoute · pesaroute.co.ke</p>
          </div>
        </div>
      </footer>

      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
    </div>
  );
}
