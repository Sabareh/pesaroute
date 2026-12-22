"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileText,
  Landmark,
  LineChart,
  Lock,
  MapPin,
  Menu,
  NotebookPen,
  Route,
  Search,
  ShieldCheck,
  Sprout,
  TriangleAlert,
  Users,
  X
} from "lucide-react";

import { useAuth } from "../lib/auth";
import { siteImages } from "../lib/siteAssets";
import TopicArt from "./TopicArt";
import ConceptShowcase from "./ConceptShowcase";
import MoneySculpture from "./MoneySculpture";
import GlobalLearning from "./GlobalLearning";
import { SignInModal } from "../learn/ui";
import { BrandLogo } from "./BrandLogo";
import { SITE_NAV_ITEMS } from "./siteNavigation";

// The homepage marketing surface — fixed-light (AppFrame is suppressed on "/"),
// rendered as a client island under the server page.tsx that owns metadata.
// Palette: Stripe-led product infrastructure, adapted to PesaRoute.
// Copy rules: docs/homepage-redesign-plan.md + conversion-psychology-plan.md.
const ACCENT = "#533AFD"; // indigo actions, links, and active state
const BRIGHT = "#0C8A57"; // verified, complete, and positive evidence
const SUCCESS_INK = "#087A4D"; // accessible green text on light surfaces
const DEEP = "#1C1E54"; // brand-dark product bands
const CHARCOAL = "#0D253D"; // authority chrome
const INK = "#0D253D";
const INK2 = "#425466";
const INK3 = "#697386";
const RED = "#C1121F"; // risk only
const PAPER = "#F6F9FC";
const PRIMARY_SOFT = "#E9E7FF";
const GREEN_SOFT = "#E7F4EC";
const AMBER = "#A16207";
const AMBER_SOFT = "#FEF3C7";
const DANGER_SOFT = "#FDE8E8";
const INFO = "#0284C7";
const INFO_SOFT = "#E8F5FC";

const AMOUNT_RANGES: Array<{ id: string; label: string }> = [
  { id: "1k-5k", label: "KES 1k – 5k" },
  { id: "5k-20k", label: "KES 5k – 20k" },
  { id: "20k-100k", label: "KES 20k – 100k" },
  { id: "100k-500k", label: "KES 100k – 500k" },
  { id: "500k-plus", label: "KES 500k+" },
  { id: "private", label: "Prefer not to say" }
];

type RouteProfile = {
  headline: string;
  summary: string;
  stops: [string, string, string, string];
};

const ROUTE_PROFILES: Record<string, RouteProfile> = {
  "1k-5k": {
    headline: "Start with the job this money must do.",
    summary: "At this range, minimums and access can matter more than a small difference in displayed yield.",
    stops: [
      "Name your goal and when you may need the money.",
      "Keep near-term needs within reach.",
      "Compare minimums, fees, and withdrawal rules.",
      "Open the latest provider documents before you decide."
    ]
  },
  "5k-20k": {
    headline: "Protect access while you learn how the product works.",
    summary: "Your route starts with liquidity, then tests whether costs and timing still make the product useful for your goal.",
    stops: [
      "Separate the goal from your emergency money.",
      "Define how quickly you may need access.",
      "Compare the net outcome, not only the headline rate.",
      "Verify fees, access terms, and the source date."
    ]
  },
  "20k-100k": {
    headline: "Compare the outcome you keep and the access you give up.",
    summary: "At this range, a small fee, tax, or timing difference becomes easier to see in shillings.",
    stops: [
      "Give the amount one clear purpose.",
      "Set the latest acceptable access date.",
      "Model fees, tax, timing, and reinvestment assumptions.",
      "Check provider status and current product documents."
    ]
  },
  "100k-500k": {
    headline: "Make concentration and provider exposure visible.",
    summary: "Your comparison should explain both the expected outcome and what happens if access, rates, or the provider changes.",
    stops: [
      "Write the goal, deadline, and pause rule.",
      "Separate short-term liquidity from longer commitments.",
      "Compare net outcomes and concentration risk.",
      "Verify the provider, custodian, documents, and dates."
    ]
  },
  "500k-plus": {
    headline: "Treat due diligence as part of the investment.",
    summary: "A larger amount makes diversification, counterparty checks, documentation, and review discipline more important.",
    stops: [
      "Document the purpose, horizon, and decision limits.",
      "Plan access across more than one time horizon.",
      "Stress-test fees, tax, concentration, and delayed access.",
      "Prepare evidence and questions for independent review."
    ]
  },
  private: {
    headline: "Build the route without disclosing your balance.",
    summary: "You can compare access, costs, risk, and evidence without entering an exact amount.",
    stops: [
      "Name the goal without recording a balance.",
      "Choose the access window that fits your situation.",
      "Compare product rules using a hypothetical range.",
      "Keep only the evidence and questions you need."
    ]
  }
};

const HERO_BOUNDARIES: Array<[string, string, string]> = [
  ["Education only", "Educational only", "PesaRoute explains routes, risks, and checks before you act elsewhere."],
  ["No movement", "No money movement", "No M-Pesa PINs, bank passwords, broker credentials, custody, or execution."],
  ["Sources shown", "Source-linked data", "Rates, fees, and assumptions stay reviewable before you decide."]
];

const PROBLEMS: Array<[string, string]> = [
  ["30+ MMF providers", "with different fees, minimums, and net returns."],
  ["SACCO shares vs deposits", "and guarantor risk most members never priced in."],
  ["T-bills pay well", "but DhowCSD and discount pricing feel technical."],
  ["Land deals go wrong", "and a deposit is not a place to learn by mistake."],
  ["US stocks look attractive", "but the route from Kenya is foggy."],
  ["Influencers disagree", "loudly, and none of them know your situation."]
];

const LOOP: Array<{ num: string; title: string; body: string; outcome: string; href: string | null }> = [
  { num: "1", title: "Learn", body: "Plain-language, Kenya-specific lessons on the product in front of you.", outcome: "You leave with the product rules in your own words.", href: "/learn" },
  { num: "2", title: "Practice", body: "Scenarios and self-checks — no real money involved.", outcome: "You test your judgment before the decision is real.", href: "/learn/practice" },
  { num: "3", title: "Simulate", body: "Your amount, real product data, net of fees and tax.", outcome: "You see which assumptions change the result.", href: "/simulate" },
  { num: "4", title: "Journal", body: "Save the decision and the reasons — privately, ranges welcome.", outcome: "You keep a decision rule you can revisit later.", href: null },
  { num: "5", title: "Review", body: "When it matters, prepare a brief and take better questions to a qualified professional you choose.", outcome: "You arrive with evidence, context, and sharper questions.", href: "/marketplace/brief" }
];

const SEGMENTS: Array<{ Icon: typeof Sprout; title: string; hook: string; amount: string; href: string }> = [
  { Icon: Sprout, title: "First salary", hook: "“I have my first salary. I don't want to waste it.”", amount: "Start from KES 5,000", href: "/simulate" },
  { Icon: Users, title: "Chama", hook: "“Our group wants structure, due diligence, and accountability.”", amount: "Simulate KES 500,000 together", href: "/marketplace/compare" },
  { Icon: Landmark, title: "SACCO member", hook: "“Deposits, shares, dividends, guarantor risk — explained.”", amount: "Understand your KES 50,000", href: "/marketplace/products" },
  { Icon: MapPin, title: "Land buyer", hook: "“Before I send a deposit, what should I verify?”", amount: "Check before KES 300,000 moves", href: "/land" },
  { Icon: LineChart, title: "Diaspora", hook: "“I want to invest back home without being conned.”", amount: "Verify from anywhere", href: "/land/before-you-pay" },
  { Icon: BookOpen, title: "Student", hook: "“I want to understand money before I make mistakes.”", amount: "Learn free from KES 0", href: "/learn" }
];

const MOMENT_TONES = [
  { ink: ACCENT, soft: PRIMARY_SOFT, border: "#C9C4FF" },
  { ink: INFO, soft: INFO_SOFT, border: "#B7DDF0" },
  { ink: ACCENT, soft: PRIMARY_SOFT, border: "#C9C4FF" },
  { ink: AMBER, soft: AMBER_SOFT, border: "#E8CE82" },
  { ink: INFO, soft: INFO_SOFT, border: "#B7DDF0" },
  { ink: ACCENT, soft: PRIMARY_SOFT, border: "#C9C4FF" }
] as const;

const CATEGORIES: Array<[string, string]> = [
  ["Money Market Funds", "/marketplace/products"],
  ["Treasury Bills", "/marketplace/products"],
  ["Treasury Bonds", "/marketplace/products"],
  ["SACCOs", "/marketplace/products"],
  ["Chamas", "/marketplace/compare"],
  ["NSE Stocks", "/marketplace/products"],
  ["US Stocks & ETFs", "/marketplace/products"],
  ["Land", "/land"],
  ["REITs", "/marketplace/products"],
  ["Fixed Deposits", "/marketplace/products"],
  ["Pensions", "/marketplace/products"],
  ["Crypto Risk Education", "/learn"]
];

// Sample comparison used in the hero + simulator showcase. Deliberately labelled
// Sample — honest placeholder until wired to the live marketplace rates feed.
type EvidenceLensKey = "claim" | "access" | "costs" | "source";

type EvidenceLensDetail = {
  value: string;
  detail: string;
};

const EVIDENCE_LENSES: Array<{ id: EvidenceLensKey; label: string }> = [
  { id: "claim", label: "Claim" },
  { id: "access", label: "Access" },
  { id: "costs", label: "Costs" },
  { id: "source", label: "Evidence" }
];

const SAMPLE_ROWS: Array<{
  name: string;
  kind: string;
  value: string;
  check: string;
  lens: Record<EvidenceLensKey, EvidenceLensDetail>;
}> = [
  {
    name: "Etica MMF",
    kind: "Money Market Fund",
    value: "KES 53,940",
    check: "Open the current fund fact sheet and verify the fee basis, withdrawal window, and how the displayed yield is calculated.",
    lens: {
      claim: { value: "Illustrative outcome", detail: "Treat the sample value as a calculation, not a provider promise. Confirm the current yield and calculation basis." },
      access: { value: "Withdrawal window", detail: "Confirm cut-off times, payout days, and whether weekends or holidays change when your money becomes available." },
      costs: { value: "Fee basis", detail: "Check the latest fact sheet for management fees and whether the displayed yield is stated before or after those costs." },
      source: { value: "CMA record + fact sheet", detail: "Check the provider in the regulator's records, then use the latest dated fund document for the product terms." }
    }
  },
  {
    name: "Stanbic MMF",
    kind: "Money Market Fund",
    value: "KES 53,420",
    check: "Compare the latest provider documents for fees, access timing, minimums, and whether the quoted yield is gross or net.",
    lens: {
      claim: { value: "Illustrative outcome", detail: "Recalculate from the same amount and period so a different reporting convention does not look like a better return." },
      access: { value: "Access terms", detail: "Confirm the current withdrawal process, processing window, cut-off time, and any minimum balance requirement." },
      costs: { value: "Net return check", detail: "Verify which fees are already reflected in the published yield and which costs could still reduce what you receive." },
      source: { value: "CMA record + fact sheet", detail: "Use the latest dated provider documents and regulator record rather than a screenshot or forwarded rate message." }
    }
  },
  {
    name: "91-Day T-Bill",
    kind: "Treasury Bill",
    value: "KES 54,110",
    check: "Confirm the next auction date, discount price, maturity date, tax treatment, and the DhowCSD steps you would need to complete.",
    lens: {
      claim: { value: "Illustrative maturity value", detail: "Separate the quoted auction yield from the discount price, tax treatment, and the amount available at maturity." },
      access: { value: "Fixed maturity", detail: "Check the auction and maturity dates. Do not assume you can withdraw on demand before the term ends." },
      costs: { value: "Discount + tax", detail: "Confirm the accepted auction rate, purchase price, withholding tax treatment, and any transaction steps that affect the outcome." },
      source: { value: "CBK notice + DhowCSD", detail: "Use current Central Bank auction notices and results together with the official DhowCSD process guidance." }
    }
  }
];

const TRACKS: Array<[string, string]> = [
  ["Money Foundations", "money-foundations"],
  ["Money Market Funds", "money-market-funds"],
  ["Treasury Bills and Bonds", "treasury-bills-and-bonds"],
  ["SACCO Smart Member", "sacco-smart-member"],
  ["Land Due Diligence Basics", "land-due-diligence-basics"],
  ["Global Stocks and ETFs", "global-stocks-and-etfs"],
  ["Scam Defense", "scam-defense"],
  ["First Salary Money Plan", "first-salary-money-plan"]
];

const REVIEW_TOPICS = ["Investment questions", "Tax questions", "SACCO and chama questions", "Land due diligence", "Diaspora planning"];

const LAND_CHECKS = ["Title search at the registry", "Seller identity & history verification", "Licensed surveyor confirmation", "Lawyer-reviewed sale agreement", "Staged payments — never everything up front"];

const PLEDGES = [
  "We never ask for your M-Pesa PIN.",
  "We never ask for bank passwords.",
  "We never ask for broker credentials.",
  "Use ranges instead of exact amounts.",
  "You control what goes into a review brief.",
  "We never hold or execute investments."
];

const FOOTER_COLS: Array<{ title: string; links: Array<[string, string]> }> = [
  { title: "Product", links: [["Learn", "/learn"], ["Simulate", "/simulate"], ["Marketplace", "/marketplace"], ["Land safety", "/land"], ["Pricing", "/pricing"]] },
  { title: "Company", links: [["About", "/about"], ["Advertise", "/advertise"], ["For professionals", "/professional"], ["Methodology", "/methodology"], ["Sources", "/sources"], ["Contact", "/contact"]] },
  { title: "Legal", links: [["Terms", "/terms"], ["Privacy", "/privacy"], ["Disclaimers", "/disclaimers"], ["Data review", "/data-freshness"]] }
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

export function HomeLanding() {
  const { ready, isAuthenticated } = useAuth();
  const [signInOpen, setSignInOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [range, setRange] = useState("5k-20k");
  const [rangeTouched, setRangeTouched] = useState(false);
  const [activeEvidence, setActiveEvidence] = useState(2);
  const [activeLens, setActiveLens] = useState<EvidenceLensKey>("access");
  const [activeJourneyStep, setActiveJourneyStep] = useState(0);
  const motionRootRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusMenu = window.requestAnimationFrame(() => {
      mobileNavRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileNavOpen(false);
        mobileMenuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        mobileNavRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusMenu);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileNavOpen]);

  useEffect(() => {
    const root = motionRootRef.current;
    if (!root) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-pr-motion]"));
    if (targets.length === 0) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-motion-visible"));
      return;
    }

    targets.forEach((target) => target.classList.add("is-motion-armed"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-motion-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12%", threshold: 0.28 }
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = motionRootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;

    const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-pr-journey-step]"));
    if (steps.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const index = Number((visible.target as HTMLElement).dataset.prJourneyStep);
        if (Number.isFinite(index)) setActiveJourneyStep(index);
      },
      { rootMargin: "-28% 0px -54%", threshold: [0, 0.2, 0.55] }
    );

    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  const brandBtn =
    "pr-action inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#533AFD] font-semibold text-white transition-colors hover:bg-[#4434D4]";
  const startHref = `/marketplace/finder?range=${range}`;
  const selectedRangeLabel = AMOUNT_RANGES.find((item) => item.id === range)?.label ?? "Selected range";
  const selectedRouteProfile = ROUTE_PROFILES[range] ?? ROUTE_PROFILES.private;
  const selectedEvidence = SAMPLE_ROWS[activeEvidence];
  const selectedEvidenceLens = selectedEvidence.lens[activeLens];
  const activeJourney = LOOP[activeJourneyStep] ?? LOOP[0];

  return (
    <div ref={motionRootRef} className="pr-home min-h-screen overflow-x-clip bg-white" style={{ color: INK }}>
      {/* ===================== NAV ===================== */}
      <header className="sticky top-0 z-50 border-b border-[#E3E8EE] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-[1280px] min-w-0 items-center gap-4 border-x border-[#E3E8EE] px-5 sm:px-8">
          <Link href="/" className="flex min-h-11 min-w-0 flex-none items-center" aria-label="PesaRoute home">
            <BrandLogo className="h-8 w-auto" priority />
          </Link>
          <nav className="mx-auto hidden h-full items-center gap-1 lg:flex" aria-label="Main">
            {SITE_NAV_ITEMS.map((item) => (
              <Link key={item.label} href={item.href} className="pr-site-nav-link inline-flex h-full min-h-11 items-center px-3 text-[14px] font-medium transition-colors hover:text-[#533AFD]" style={{ color: INK2 }}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex min-w-0 flex-none items-center gap-3 sm:gap-4">
            <Link href="/marketplace/products" aria-label="Search products" title="Search products" className="hidden h-11 w-11 items-center justify-center rounded-md border border-[#D7DEE7] text-[#425466] transition-colors hover:border-[#533AFD] hover:text-[#533AFD] sm:inline-flex">
              <Search className="h-[18px] w-[18px]" aria-hidden />
            </Link>
            {ready && isAuthenticated ? (
              <Link href="/workspace" className={`${brandBtn} px-5 py-[11px] text-[14.5px]`}>
                Open workspace
              </Link>
            ) : (
              <>
                <button type="button" onClick={() => setSignInOpen(true)} className="inline-flex min-h-11 items-center whitespace-nowrap px-2 text-[14.5px] font-medium transition-colors hover:text-[#533AFD]" style={{ color: INK }}>
                  Log in
                </button>
                <Link href="/learn" className={`${brandBtn} hidden whitespace-nowrap px-5 py-[11px] text-[14.5px] sm:inline-flex`}>
                  Start free
                </Link>
              </>
            )}
          </div>
          <button
            ref={mobileMenuButtonRef}
            type="button"
            onClick={() => setMobileNavOpen((open) => !open)}
            aria-controls="public-mobile-navigation"
            aria-expanded={mobileNavOpen}
            aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
            data-open={mobileNavOpen}
            className="pr-nav-trigger flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#D7DEE7] text-[#0D253D] transition-colors hover:border-[#533AFD] hover:text-[#533AFD] lg:hidden"
          >
            {mobileNavOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
          </div>
      </header>

      <div
        data-open={mobileNavOpen}
        className={`pr-mobile-nav-backdrop fixed inset-0 top-16 z-40 bg-[#0D253D]/25 lg:hidden ${mobileNavOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setMobileNavOpen(false)}
        aria-hidden="true"
      />
      <nav
        ref={mobileNavRef}
        id="public-mobile-navigation"
        aria-label="Mobile main navigation"
        aria-hidden={!mobileNavOpen}
        inert={!mobileNavOpen}
        data-open={mobileNavOpen}
        className={`pr-app-mobile-nav-panel fixed inset-x-0 top-16 z-[60] border-b border-[#D7DEE7] bg-white shadow-[0_18px_40px_rgba(13,37,61,0.12)] lg:hidden ${mobileNavOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"}`}
      >
        <div className="mx-auto flex max-w-[1280px] flex-col px-5 py-3 sm:px-8">
          {SITE_NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileNavOpen(false)}
              className="pr-mobile-nav-link inline-flex min-h-11 items-center justify-between border-b border-[#E3E8EE] text-[15px] font-semibold text-[#0D253D] last:border-b-0"
            >
              {item.label}
              <ArrowRight className="h-4 w-4 text-[#697386]" aria-hidden />
            </Link>
          ))}
          <Link
            href={isAuthenticated ? "/workspace" : "/learn"}
            onClick={() => setMobileNavOpen(false)}
            className={`${brandBtn} pr-mobile-nav-link mt-3 px-5 text-[14.5px]`}
          >
            {isAuthenticated ? "Open workspace" : "Start free"}
          </Link>
        </div>
      </nav>

      <main>

      {/* ===================== 1 · HERO ===================== */}
      <section className="pr-cinematic-hero relative isolate overflow-hidden bg-[#07131D] text-white">
        <Image
          alt={siteImages.homeHero.alt}
          className="pr-home-hero-media absolute inset-0 h-full w-full object-cover object-[66%_center] sm:object-[68%_center]"
          fill
          priority
          sizes="100vw"
          src={siteImages.homeHero.src}
        />
        <div className="absolute inset-0 bg-[#07131D]/10" />
        <div className="absolute inset-y-0 left-0 w-full bg-[#07131D]/60 lg:w-[62%] lg:bg-[#07131D]/75" />
        <div className="relative mx-auto flex min-h-[580px] w-full max-w-[1280px] items-end border-x border-white/15 px-5 pb-6 pt-10 sm:min-h-[620px] sm:px-8 sm:pb-9 lg:min-h-[600px] lg:px-12 lg:pb-10">
          <div className="max-w-[960px]">
            <h1 className="pr-home-hero-copy pr-home-hero-copy-1 pr-home-expressive-title max-w-[960px]">
              Kenyan investing, made understandable.
            </h1>
            <p className="pr-home-hero-copy pr-home-hero-copy-2 pr-type-hero-lede mt-5 max-w-[650px] text-white/80">
              Learn how Kenyan investment routes work, compare the evidence, test the trade-offs, and keep the questions
              you still need answered before you act elsewhere.
            </p>
            <div className="pr-home-hero-copy pr-home-hero-copy-3 mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link href="#decision-start" className="pr-action inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[16px] font-semibold text-[#1C1E54] transition-colors hover:bg-[#F6F9FC]">
                See my decision route <ArrowRight className="h-[18px] w-[18px]" aria-hidden />
              </Link>
              <Link href="/marketplace/products" className="pr-action inline-flex min-h-12 items-center justify-center rounded-full border border-white/45 px-6 text-[16px] font-semibold text-white transition-colors hover:border-white hover:bg-white/10">
                Explore product evidence
              </Link>
              <Link href="#money-in-3d" className="inline-flex min-h-12 items-center justify-center gap-2 px-2 text-[14px] font-semibold text-white underline underline-offset-4">
                See money in 3D <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
            <dl className="pr-home-hero-rail mt-8 grid max-w-[760px] grid-cols-3 border-y border-white/20">
              {HERO_BOUNDARIES.map(([mobileTitle, title, body]) => (
                <div key={title} className="border-r border-white/20 px-2 py-4 first:pl-0 last:border-r-0 last:pr-0 sm:px-4">
                  <dt className="flex items-center gap-1.5 text-[11.5px] font-semibold leading-tight text-white sm:gap-2 sm:text-[13px]">
                    <ShieldCheck className="h-3.5 w-3.5 flex-none text-[#7DE2B8] sm:h-4 sm:w-4" aria-hidden />
                    <span className="sm:hidden">{mobileTitle}</span>
                    <span className="hidden sm:inline">{title}</span>
                  </dt>
                  <dd className="pr-type-caption mt-2 hidden text-white/70 lg:block">{body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <MoneySculpture />

      <section id="decision-start" className="border-b border-[#E3E8EE] bg-white scroll-mt-16">
        <div className="mx-auto grid max-w-[1280px] border-x border-[#E3E8EE] lg:grid-cols-[0.82fr_1.18fr]">
          <div className="bg-[#F8F7FF] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
            <div id="route-range" className="scroll-mt-24 border-b border-[#D7DEE7] pb-5">
              <p className="text-[13px] font-semibold" style={{ color: INK2 }}>
                {rangeTouched ? "Your starting range" : "Suggested starting range"} · {selectedRangeLabel}
              </p>
              <label htmlFor="hero-amount-range" className="mt-4 block text-sm font-semibold">Choose a private starting range</label>
              <select id="hero-amount-range" value={range} onChange={(event) => { setRange(event.target.value); setRangeTouched(true); }} aria-describedby="hero-range-feedback" className="mt-2 min-h-12 w-full rounded-md border border-[#AFC2D4] bg-white px-3 text-sm font-semibold text-[#0A2540] focus-visible:outline-2 focus-visible:outline-[#533AFD] focus-visible:outline-offset-2">
                {AMOUNT_RANGES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
              <p id="hero-range-feedback" className="mt-2 text-xs leading-5 text-[#425466]" aria-live="polite">{range === "private" ? "Your route will use no amount." : `${selectedRangeLabel} will shape the examples, not a recommendation.`} No exact balance required.</p>
            </div>
            <div key={range} className="pr-route-profile">
              <h2 className="pr-type-feature mt-7 max-w-[520px]">
                {selectedRouteProfile.headline}
              </h2>
              <p className="pr-type-body mt-4 max-w-[520px]" style={{ color: INK2 }}>
                {selectedRouteProfile.summary}
              </p>
              <ol className="pr-live-route relative mt-8 border-y border-[#D7DEE7]" aria-label="Your four-part decision route">
                {(["Purpose", "Access", "Compare", "Verify"] as const).map((label, index) => (
                  <li key={label} className="pr-live-route-stop relative grid grid-cols-[42px_minmax(0,1fr)] gap-4 border-b border-[#D7DEE7] py-4 last:border-b-0">
                    <span className="pr-type-caption relative z-[2] flex h-8 w-8 items-center justify-center border bg-white font-bold tabular-nums" style={{ borderColor: index === 3 ? BRIGHT : ACCENT, color: index === 3 ? SUCCESS_INK : ACCENT }}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold" style={{ color: index === 3 ? SUCCESS_INK : ACCENT }}>{label}</p>
                      <p className="mt-1 text-[13.5px] leading-[1.5]" style={{ color: INK }}>{selectedRouteProfile.stops[index]}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-5 flex items-start gap-3 border-y border-[#B9DFC9] bg-[#F1FAF5] py-3">
              <ShieldCheck className="mt-0.5 h-[17px] w-[17px] flex-none" style={{ color: BRIGHT }} aria-hidden />
              <p className="text-[12px] leading-[1.5]" style={{ color: INK2 }}>
                Your range shapes educational examples only. PesaRoute does not move money or turn this route into personalized investment advice.
              </p>
            </div>
            <Link href="/learn/tracks/money-foundations" className={`${brandBtn} mt-6 px-6 py-[13px] text-[15px]`}>
              Open my full learning route <ArrowRight className="h-[17px] w-[17px]" aria-hidden />
            </Link>
          </div>

          <div className="border-t border-[#E3E8EE] lg:border-l lg:border-t-0">
            <div className="bg-[#1C1E54] px-5 py-5 text-white sm:px-8 lg:px-10">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
                <div>
                  <p className="text-[18px] font-semibold">Evidence lens</p>
                  <p className="mt-1 text-[12.5px] text-white/65">Illustrative comparison · KES 50,000 · 12 months</p>
                </div>
                <p className="text-[12px] text-white/70 sm:text-right">Change the lens, then inspect a route</p>
              </div>
              <div className="mt-4 grid grid-cols-4 overflow-hidden rounded-md border border-white/25" role="group" aria-label="Comparison evidence lens">
                {EVIDENCE_LENSES.map((lens) => {
                  const on = activeLens === lens.id;
                  return (
                    <button
                      key={lens.id}
                      type="button"
                      aria-pressed={on}
                      aria-controls="evidence-lens-panel"
                      onClick={() => setActiveLens(lens.id)}
                      className={`pr-evidence-lens-tab min-h-11 border-r border-white/20 px-2 text-[12px] font-semibold last:border-r-0 ${on ? "bg-white text-[#1C1E54]" : "bg-transparent text-white/80 hover:bg-white/10 hover:text-white"}`}
                    >
                      {lens.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="pr-type-caption border-b border-[#E3E8EE] bg-[#F6F9FC] px-5 py-3 sm:px-8 lg:px-10" style={{ color: INK2 }}>
              Select a row to inspect the same comparison through the chosen lens.
            </div>
            <div className="divide-y divide-[#E3E8EE]">
              {SAMPLE_ROWS.map((row, i) => (
                <button
                  key={row.name}
                  type="button"
                  aria-pressed={activeEvidence === i}
                  aria-label={`Inspect ${row.name}`}
                  onClick={() => setActiveEvidence(i)}
                  aria-controls="evidence-lens-panel"
                  className={`pr-evidence-row group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-5 text-left sm:px-8 lg:px-10 ${activeEvidence === i ? "bg-[#E9E7FF]" : "bg-white"}`}
                >
                  <div>
                    <p className="text-[15px] font-semibold" style={{ color: INK }}>{row.name}</p>
                    <p className="mt-1 text-[12px]" style={{ color: INK3 }}>{row.kind}</p>
                  </div>
                  <span className="flex items-center gap-3">
                    <span className="text-[18px] font-semibold tabular-nums" style={{ color: activeEvidence === i ? ACCENT : INK }}>{row.value}</span>
                    <ArrowRight className={`h-4 w-4 flex-none transition-all ${activeEvidence === i ? "translate-x-0 opacity-100" : "translate-x-0 opacity-60 sm:-translate-x-1 sm:opacity-0 sm:group-hover:translate-x-0 sm:group-hover:opacity-100"}`} style={{ color: ACCENT }} aria-hidden />
                  </span>
                </button>
              ))}
            </div>
            <div id="evidence-lens-panel" role="region" aria-label="Selected evidence detail" className="grid border-t border-[#B7DDF0] sm:grid-cols-[190px_minmax(0,1fr)]" style={{ background: INFO_SOFT }} aria-live="polite">
              <div className="border-b border-[#B7DDF0] px-5 py-5 sm:border-b-0 sm:border-r sm:px-8 lg:pl-10 lg:pr-6">
                <p className="text-[12px] font-semibold" style={{ color: INFO }}>{selectedEvidence.name}</p>
                <p className="mt-2 text-[20px] font-semibold tabular-nums" style={{ color: INK }}>{selectedEvidence.value}</p>
                <p className="pr-type-caption mt-1" style={{ color: INK3 }}>Illustrative net value</p>
              </div>
              <div key={`${selectedEvidence.name}-${activeLens}`} className="pr-evidence-insight px-5 py-5 sm:px-8 lg:pl-7 lg:pr-10">
                <div className="flex items-start gap-3">
                  <Route className="mt-0.5 h-[18px] w-[18px] flex-none" style={{ color: INFO }} aria-hidden />
                  <div>
                    <p className="text-[13px] font-semibold" style={{ color: INK }}>{selectedEvidenceLens.value}</p>
                    <p className="mt-1 text-[12px] leading-[1.55]" style={{ color: INK2 }}>{selectedEvidenceLens.detail}</p>
                  </div>
                </div>
              </div>
            </div>
            <p className="border-t border-[#E3E8EE] px-5 py-4 text-[12.5px] leading-[1.55] sm:px-8 lg:px-10" style={{ color: INK2 }}>
              <span className="font-semibold" style={{ color: INK }}>Next check for {selectedEvidence.name}</span>
              <span className="mt-1 block">{selectedEvidence.check}</span>
              <span className="pr-type-caption mt-2 block" style={{ color: INK3 }}>Educational estimate, not advice.</span>
            </p>
          </div>
        </div>
      </section>

      {/* ===================== 2 · PROBLEM ===================== */}
      <section className="border-y border-[#E3E8EE] bg-white text-[#0D253D]">
        <div className="mx-auto max-w-[1280px] border-x border-[#E3E8EE] px-5 py-14 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-5"><div><h2 className="pr-type-section">Make room for understanding.</h2><p className="mt-4 max-w-2xl text-base leading-7 text-[#425466]">From your first buffer to a product comparison, work through the decisions that matter to your money.</p></div><Link href="/learn/tracks" className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#533AFD]">All learning tracks <ArrowRight size={17} aria-hidden /></Link></div>
          <div className="mt-8 grid gap-6 md:grid-cols-[1.35fr_1fr]">
            <Link href="/learn/tracks/money-foundations" className="group"><TopicArt topic="foundations" className="aspect-[3/2]" /><h3 className="mt-4 flex items-center justify-between gap-3 text-xl font-semibold">Money Foundations <ArrowRight size={20} aria-hidden /></h3><p className="mt-2 text-sm leading-6 text-[#425466]">Give your savings a purpose before choosing a product.</p></Link>
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-1">
              <Link href="/learn/tracks/money-market-funds" className="grid gap-4 md:grid-cols-[160px_minmax(0,1fr)] md:items-center"><TopicArt topic="mmf" className="aspect-[3/2] md:aspect-square" /><div><h3 className="text-lg font-semibold">Money market funds</h3><p className="mt-2 text-sm leading-6 text-[#425466]">Look beyond a headline rate to costs, access, and what the fund holds.</p><ArrowRight className="mt-3 text-[#533AFD]" size={18} aria-hidden /></div></Link>
              <Link href="/land" className="grid gap-4 border-t border-[#E3E8EE] pt-6 sm:border-t-0 sm:pt-0 md:grid-cols-[160px_minmax(0,1fr)] md:items-center md:border-t md:pt-6"><TopicArt topic="land" className="aspect-[3/2] md:aspect-square" /><div><h3 className="text-lg font-semibold">Land, with your eyes open</h3><p className="mt-2 text-sm leading-6 text-[#425466]">Understand the questions behind the plot, the paperwork, and the price.</p><ArrowRight className="mt-3 text-[#533AFD]" size={18} aria-hidden /></div></Link>
            </div>
          </div>
          <ConceptShowcase />
        </div>
      </section>
      <section className="bg-white">
        <div className="mx-auto grid max-w-[1280px] border-x border-[#E3E8EE] lg:grid-cols-[0.82fr_1.18fr]">
          <div className="px-5 py-16 sm:px-8 sm:py-20 lg:border-r lg:border-[#E3E8EE] lg:px-12 lg:py-24">
            <h2 className="pr-type-section max-w-[520px]">
              More options have not made the decision easier.
            </h2>
            <p className="pr-type-body mt-5 max-w-[500px]" style={{ color: INK2 }}>
              Kenya&apos;s investment landscape is expanding. The hard work is still understanding access, fees, risk,
              timing, and who stands behind each product.
            </p>
            <div className="mt-9 border-y px-4 py-5" style={{ borderColor: "rgba(193,18,31,0.32)", background: DANGER_SOFT }}>
              <p className="flex items-center gap-2 text-[13px] font-bold" style={{ color: RED }}>
                <TriangleAlert className="h-4 w-4 flex-none" aria-hidden /> Where mistakes become expensive
              </p>
              <p className="mt-2 text-[14px] leading-[1.6]" style={{ color: INK2 }}>
                Land deposits need document checks, SACCO terms can affect guarantor exposure, and yesterday&apos;s rate
                screenshot may already be out of date.
              </p>
            </div>
          </div>
          <div className="px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-24">
            <div className="divide-y border-y border-[#E3E8EE]">
              {PROBLEMS.map(([lead, rest], index) => (
                <div key={lead} className="grid gap-2 py-5 sm:grid-cols-[42px_0.72fr_1fr] sm:items-start sm:gap-5">
                  <span className="text-[12px] font-semibold tabular-nums" style={{ color: ACCENT }}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-[16px] font-semibold leading-[1.45]">{lead}</h3>
                  <p className="text-[14px] leading-[1.55]" style={{ color: INK2 }}>{rest}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[14px] font-semibold" style={{ color: INK }}>
              PesaRoute gives you a route, the assumptions, and the source checks to verify next.
            </p>
          </div>
        </div>
      </section>

      {/* ===================== 3 · THE LOOP ===================== */}
      <section className="border-y border-[#E3E8EE]" style={{ background: PAPER }}>
        <div className="mx-auto grid max-w-[1280px] border-x border-[#E3E8EE] lg:grid-cols-[0.78fr_1.22fr]">
          <div className="px-5 py-16 sm:px-8 sm:py-20 lg:border-r lg:border-[#E3E8EE] lg:px-12 lg:py-24">
            <div className="lg:sticky lg:top-24">
              <h2 className="pr-type-section max-w-[520px]">One decision. Five connected moves.</h2>
              <p className="pr-type-body mt-5 max-w-[520px]" style={{ color: INK2 }}>
                Follow one route from understanding the product to recording your reasoning and preparing sharper questions.
              </p>
              <div className="mt-10 hidden grid-cols-[12px_minmax(0,1fr)] gap-6 lg:grid" aria-hidden="true">
                <div className="relative min-h-[236px] bg-[#D7DEE7]">
                  <span
                    className="pr-journey-progress-fill absolute inset-x-0 top-0 origin-top bg-[#533AFD]"
                    style={{ transform: `scaleY(${(activeJourneyStep + 1) / LOOP.length})` }}
                  />
                  {LOOP.map((step, index) => (
                    <span
                      key={step.num}
                      className="pr-journey-progress-stop absolute left-1/2 h-3 w-3 -translate-x-1/2 border-2 bg-[#F6F9FC]"
                      style={{
                        top: `${(index / (LOOP.length - 1)) * 100}%`,
                        borderColor: index <= activeJourneyStep ? ACCENT : "#AAB4C3",
                        transform: "translate(-50%, -50%)"
                      }}
                    />
                  ))}
                </div>
                <div key={activeJourney.num} className="pr-journey-active border-y border-[#CBD5E1] py-5">
                  <p className="text-[12px] font-semibold" style={{ color: ACCENT }}>Current move · 0{activeJourney.num}</p>
                  <p className="mt-3 text-[30px] font-normal leading-[1.08]" style={{ color: INK }}>{activeJourney.title}</p>
                  <p className="pr-type-small mt-3 max-w-[380px]" style={{ color: INK2 }}>{activeJourney.outcome}</p>
                </div>
              </div>
            </div>
          </div>
          <ol className="border-t border-[#CBD5E1] lg:border-t-0">
            {LOOP.map((step, index) => {
              const active = activeJourneyStep === index;
              const content = (
                <div className="grid w-full grid-cols-[48px_minmax(0,1fr)_24px] gap-4 sm:grid-cols-[72px_minmax(0,1fr)_32px] sm:gap-6">
                  <span className="text-[28px] font-light tabular-nums sm:text-[38px]" style={{ color: active ? ACCENT : INK3 }}>0{step.num}</span>
                  <div className="min-w-0">
                    <h3 className="pr-type-step">{step.title}</h3>
                    <p className="pr-type-small mt-3 max-w-[600px] sm:text-[15px]" style={{ color: INK2 }}>{step.body}</p>
                    <p className="mt-6 border-t border-[#D7DEE7] pt-4 text-[12.5px] font-semibold leading-[1.5]" style={{ color: active ? SUCCESS_INK : INK2 }}>
                      {step.outcome}
                    </p>
                  </div>
                  {step.href ? <ArrowRight className="mt-1 h-5 w-5 transition-transform group-hover:translate-x-1" style={{ color: ACCENT }} aria-hidden /> : <span />}
                </div>
              );

              return (
                <li
                  key={step.num}
                  data-pr-journey-step={index}
                  aria-current={active ? "step" : undefined}
                  className={`pr-journey-step border-b border-[#CBD5E1] transition-colors ${active ? "bg-[#F0EFFF]" : "bg-white"}`}
                >
                  {step.href ? (
                    <Link href={step.href} className="group flex min-h-[220px] items-center px-5 py-10 sm:px-8 lg:min-h-[280px] lg:px-10">{content}</Link>
                  ) : (
                    <div className="flex min-h-[220px] items-center px-5 py-10 sm:px-8 lg:min-h-[280px] lg:px-10">{content}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ===================== 4 · SEGMENT DOORS ===================== */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1280px] border-x border-[#E3E8EE] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="grid gap-5 lg:grid-cols-[0.78fr_1.22fr] lg:items-end">
            <h2 className="pr-type-section max-w-[520px]">Start with the money moment you are actually in.</h2>
            <p className="pr-type-body max-w-[580px] lg:justify-self-end" style={{ color: INK2 }}>
              The route changes when the decision is a first salary, a chama contribution, a SACCO commitment, or a land deposit.
            </p>
          </div>
          <div className="mt-10 grid border-x border-t border-[#E3E8EE] sm:grid-cols-2">
            {SEGMENTS.map(({ Icon, title, hook, amount, href }, index) => {
              const tone = MOMENT_TONES[index] ?? MOMENT_TONES[0];
              return (
                <Link key={title} href={href} className="group grid min-h-[176px] grid-cols-[48px_minmax(0,1fr)] gap-4 border-b border-[#E3E8EE] p-5 transition-colors hover:bg-[#F6F9FC] sm:odd:border-r sm:p-6">
                  <span className="flex h-12 w-12 items-center justify-center border" style={{ color: tone.ink, background: tone.soft, borderColor: tone.border }}>
                    <Icon className="h-[22px] w-[22px]" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="text-[18px] font-semibold">{title}</span>
                    <span className="mt-2 block text-[14px] leading-[1.55]" style={{ color: INK2 }}>{hook}</span>
                    <span className="mt-5 flex items-center gap-2 text-[13px] font-semibold" style={{ color: ACCENT }}>
                      {amount} <ArrowRight className="h-4 w-4 flex-none transition-transform group-hover:translate-x-1" aria-hidden />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== 5 · CATEGORIES ===================== */}
      <section className="border-y border-[#E3E8EE]" style={{ background: PAPER }}>
        <div className="mx-auto max-w-[1280px] border-x border-[#E3E8EE] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
            <h2 className="pr-type-section max-w-[700px]">Build knowledge around the products Kenyans actually use.</h2>
            <Link href="/marketplace/products" className="inline-flex min-h-11 items-center gap-2 text-[14.5px] font-semibold transition-opacity hover:opacity-75" style={{ color: ACCENT }}>
              Open the evidence library <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-10 grid gap-px border border-[#D7DEE7] bg-[#D7DEE7] sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map(([label, href], index) => (
              <Link key={label} href={href} className="group flex min-h-[78px] items-center justify-between gap-4 bg-white px-5 py-4 transition-colors hover:bg-[#E9E7FF]">
                <span className="flex items-center gap-3">
                  <span className="pr-type-caption font-semibold tabular-nums" style={{ color: INK3 }}>{String(index + 1).padStart(2, "0")}</span>
                  <span className="text-[15px] font-semibold" style={{ color: INK }}>{label}</span>
                </span>
                <ArrowRight className="h-4 w-4 flex-none transition-transform group-hover:translate-x-1" style={{ color: ACCENT }} aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <GlobalLearning />

      {/* ===================== 6 · SIMULATOR ===================== */}
      <section className="pr-diagonal-section pr-diagonal-dark text-white">
        <div className="mx-auto grid max-w-[1280px] border-x border-white/15 lg:grid-cols-[0.82fr_1.18fr]">
          <div className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
            <h2 className="pr-type-section max-w-[530px]">Test the trade-offs before you test your money.</h2>
            <p className="pr-type-body mt-5 max-w-[500px] text-white/75">
              Use your amount range to compare access, fees, tax, and timing. Every result keeps its assumptions and
              references visible, and PesaRoute never declares a product “best”.
            </p>
            <Link href="/marketplace/compare" className="pr-action mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-[#1C1E54] transition-colors hover:bg-[#F6F9FC]">
              Run my own comparison <ArrowRight className="h-[17px] w-[17px]" aria-hidden />
            </Link>
          </div>
          <div className="border-t border-white/15 bg-white text-[#0D253D] lg:border-l lg:border-t-0">
            <div className="flex items-start justify-between gap-5 border-b border-[#E3E8EE] px-5 py-6 sm:px-8 lg:px-10">
              <div>
                <p className="text-[18px] font-semibold">Net value after 12 months</p>
                <p className="mt-1 text-[13px]" style={{ color: INK3 }}>Illustrative amount · KES 50,000</p>
              </div>
              <span className="pr-type-caption border border-[#D7DEE7] px-2.5 py-1 font-semibold uppercase" style={{ color: INK3 }}>Sample</span>
            </div>
            <div data-pr-motion="bars" className="pr-simulator-bars divide-y divide-[#E3E8EE]">
              {SAMPLE_ROWS.map((row, index) => {
                const pct = row.name === "91-Day T-Bill" ? 100 : row.name === "Etica MMF" ? 96 : 88;
                return (
                  <div key={row.name} className="px-5 py-6 sm:px-8 lg:px-10">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
                      <div>
                        <p className="text-[15px] font-semibold">{row.name}</p>
                        <p className="mt-1 text-[12px]" style={{ color: INK3 }}>{row.kind}</p>
                      </div>
                      <p className="text-[20px] font-semibold tabular-nums" style={{ color: index === 2 ? ACCENT : INK }}>{row.value}</p>
                    </div>
                    <div className="mt-4 h-1.5 bg-[#E9EDF2]">
                      <div className="pr-simulator-fill h-full" style={{ width: `${pct}%`, background: index === 2 ? ACCENT : "#8290A3" }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="border-t border-[#E3E8EE] px-5 py-5 text-[12.5px] leading-[1.55] sm:px-8 lg:px-10" style={{ color: INK2 }}>
              Educational estimate, not advice. Verify current rates, fees, tax, and access rules with the provider or regulator.
            </p>
          </div>
        </div>
      </section>

      {/* ===================== 7 · LEARNING ===================== */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1280px] border-x border-[#E3E8EE] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="grid gap-5 lg:grid-cols-[0.82fr_1.18fr] lg:items-end">
            <h2 className="pr-type-section max-w-[620px]">Build judgment, not just product vocabulary.</h2>
            <p className="pr-type-body max-w-[590px] lg:justify-self-end" style={{ color: INK2 }}>
              Short tracks use Kenyan scenarios, practice, and progress markers. Learning can be motivating; investment
              returns are never treated like a game.
            </p>
          </div>
          <div className="mt-10 divide-y border-y border-[#CBD5E1]">
            {TRACKS.map(([title, slug], index) => (
              <Link key={title} href={`/learn/tracks/${slug}`} className="group grid min-h-[72px] grid-cols-[38px_minmax(0,1fr)_auto] items-center gap-4 py-3 transition-colors hover:bg-[#F6F9FC] sm:grid-cols-[56px_minmax(0,1fr)_150px_40px] sm:px-3">
                <span className="text-[12px] font-semibold tabular-nums" style={{ color: ACCENT }}>{String(index + 1).padStart(2, "0")}</span>
                <span className="text-[16px] font-semibold">{title}</span>
                <span className="hidden text-[13px] sm:block" style={{ color: INK3 }}>View track outline</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" style={{ color: ACCENT }} aria-hidden />
              </Link>
            ))}
          </div>
          <Link href="/learn/tracks" className="mt-7 inline-flex min-h-11 items-center gap-2 text-[14.5px] font-semibold" style={{ color: ACCENT }}>
            Browse all learning tracks <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* ===================== 8 · JOURNAL ===================== */}
      <section className="border-t border-[#E3E8EE]" style={{ background: PAPER }}>
        <div className="mx-auto grid max-w-[1280px] items-center border-x border-[#E3E8EE] lg:grid-cols-2">
          <div className="pr-reveal order-2 border-t border-[#E8CE82] bg-[#FFFBF1] px-5 py-10 sm:px-8 sm:py-12 lg:order-1 lg:border-r lg:border-t-0 lg:px-12 lg:py-16">
            <div className="flex items-center gap-2.5">
              <NotebookPen className="h-5 w-5" style={{ color: ACCENT }} aria-hidden />
              <p className="text-[14px] font-bold">Decision · 14 Mar 2026</p>
              <span className="pr-type-caption ml-auto border px-2.5 py-1 font-semibold" style={{ color: SUCCESS_INK, background: GREEN_SOFT, borderColor: "#B9DFC9" }}>
                Private
              </span>
            </div>
            <p className="mt-5 text-[20px] font-semibold">Moved emergency fund to an MMF</p>
            <p className="mt-1 text-[13px]" style={{ color: INK2 }}>
              Amount: <span className="font-bold">KES 20k – 100k</span> (range mode)
            </p>
            <p className="mt-5 border-y border-[#E3E8EE] py-5 text-[14px] leading-[1.65]" style={{ color: INK2 }}>
              “Chose net yield over the highest gross number. Withdrawal is 2–3 days which fits an emergency fund. Review
              when the CBK rate changes.”
            </p>
            <p className="mt-3 flex items-center gap-2 text-[12px] font-semibold" style={{ color: INK3 }}>
              <Clock3 className="h-4 w-4 flex-none" aria-hidden /> Review reminder · 14 Jun 2026
            </p>
          </div>
          <div className="pr-reveal order-1 px-5 py-16 sm:px-8 sm:py-20 lg:order-2 lg:px-12 lg:py-24">
            <h2 className="pr-type-section max-w-[520px]">Remember the reason, not only the result.</h2>
            <p className="pr-type-body mt-4 max-w-[460px]" style={{ color: INK2 }}>
              Private by default. Ranges welcome. Your reasoning and review reminders stay yours until you decide to use
              them in a conversation.
            </p>
          </div>
        </div>
      </section>

      {/* ===================== 9 · REVIEW PREPARATION ===================== */}
      <section id="review-preparation" aria-labelledby="review-preparation-title" className="border-t border-[#E3E8EE] bg-white">
        <div className="mx-auto grid max-w-[1280px] items-center border-x border-[#E3E8EE] lg:grid-cols-2">
          <div className="pr-reveal px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
            <h2 id="review-preparation-title" className="pr-type-section max-w-[540px]">Arrive with facts, assumptions, and better questions.</h2>
            <p className="pr-type-body mt-4 max-w-[470px]" style={{ color: INK2 }}>
              Build a concise brief with your goal, product shortlist, assumptions, and unanswered questions. PesaRoute
              does not currently match you with or verify professionals; you choose who reviews it.
            </p>
            <div className="mt-7 grid border-y border-[#E3E8EE] sm:grid-cols-2">
              {REVIEW_TOPICS.map((c) => (
                <span key={c} className="flex min-h-11 items-center border-b border-[#E3E8EE] py-2 pr-4 text-[12.5px] font-semibold last:border-b-0 sm:odd:border-r sm:odd:pl-0 sm:even:pl-4">
                  {c}
                </span>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link href="/marketplace/brief" className={`${brandBtn} px-6 py-[13px] text-[15px]`}>
                Prepare a review brief
              </Link>
              <Link href="/professional" className="inline-flex min-h-11 items-center gap-2 text-[14px] font-bold transition-opacity hover:opacity-80" style={{ color: ACCENT }}>
                View the workspace preview <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
          <div className="pr-reveal border-t border-[#B7DDF0] px-5 py-10 sm:px-8 sm:py-12 lg:border-l lg:border-t-0 lg:px-12 lg:py-16" style={{ background: INFO_SOFT }}>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center border border-[#B7DDF0] bg-white" style={{ color: INFO }}>
                <ClipboardCheck className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-[15px] font-bold">Review-preparation brief</p>
                <p className="text-[12px]" style={{ color: INK3 }}>
                  Example structure, not a live review
                </p>
              </div>
              <span className="pr-type-caption ml-auto border border-[#D7DEE7] px-2.5 py-1 font-semibold uppercase" style={{ color: ACCENT }}>
                Preview
              </span>
            </div>
            <div className="mt-5 border border-[#E3E8EE] p-4" style={{ background: PAPER }}>
              <p className="text-[12px] font-bold" style={{ color: INK2 }}>
                Included by you
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {["Goal and deadline", "Amount range", "Product shortlist"].map((s) => (
                  <span key={s} className="pr-type-caption inline-flex items-center gap-1.5 border border-[#D7DEE7] bg-white px-2.5 py-1 font-bold" style={{ color: ACCENT }}>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> {s}
                  </span>
                ))}
                {["Exact balances", "Contacts"].map((s) => (
                  <span key={s} className="pr-type-caption inline-flex items-center gap-1.5 border border-[#D7DEE7] bg-white px-2.5 py-1 font-bold" style={{ color: INK3 }}>
                    <X className="h-3.5 w-3.5" aria-hidden /> {s}
                  </span>
                ))}
              </div>
              <p className="pr-type-caption mt-2.5" style={{ color: INK3 }}>
                You decide what to include before exporting or sharing.
              </p>
            </div>
            <p className="pr-type-caption mt-3.5" style={{ color: INK3 }}>
              Take the brief to a qualified adviser, lawyer, surveyor, or tax professional you select independently.
            </p>
          </div>
        </div>
      </section>

      {/* ===================== 10 · LAND ===================== */}
      <section className="mx-auto grid max-w-[1280px] items-center border-x border-[#E3E8EE] lg:grid-cols-2">
        <div className="pr-reveal px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <h2 className="pr-type-section max-w-[530px]">A land deposit should follow verification, never precede it.</h2>
          <p className="pr-type-body mt-4 max-w-[470px]" style={{ color: INK2 }}>
            A due-diligence workflow built for Kenyan land reality — plus county-level market data and an honest land vs
            MMF vs T-bill comparison.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link href="/land/checklist" className={`${brandBtn} px-6 py-[13px] text-[15px]`}>
              Open the land checklist
            </Link>
            <Link href="/land/explore" className="inline-flex min-h-11 items-center gap-2 text-[14px] font-bold transition-opacity hover:opacity-80" style={{ color: ACCENT }}>
              Explore county land data <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="pr-reveal border-t border-[#B9DFC9] px-5 py-10 sm:px-8 sm:py-12 lg:border-l lg:border-t-0 lg:px-12 lg:py-16" style={{ background: GREEN_SOFT }}>
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5" style={{ color: BRIGHT }} aria-hidden />
            <p className="text-[14px] font-bold">Before-you-pay checklist</p>
          </div>
          <ul className="mt-4 flex flex-col gap-3">
            {LAND_CHECKS.map((c) => (
              <li key={c} className="flex items-start gap-2.5 text-[13.5px] leading-[1.5]" style={{ color: INK2 }}>
                <CheckCircle2 className="mt-0.5 h-[17px] w-[17px] flex-none" style={{ color: BRIGHT }} aria-hidden />
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-[rgba(11,18,32,0.08)] pt-3.5 text-[12px]" style={{ color: INK3 }}>
            The checklist helps you prepare questions for a lawyer or licensed surveyor you choose independently.
          </p>
        </div>
      </section>

      {/* ===================== 11 · PRIVACY PLEDGE (charcoal band) ===================== */}
      <section className="pr-diagonal-section pr-diagonal-dark">
        <div className="pr-reveal mx-auto max-w-[1280px] border-x border-white/15 px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="max-w-[760px]">
            <h2 className="pr-type-section text-white">
              Plan privately. Share only when ready<span style={{ color: BRIGHT }}>.</span>
            </h2>
            <p className="pr-type-body mt-4 max-w-[580px] text-white/70">
              Your learning and preparation should not require handing over credentials, exact balances, or control of your money.
            </p>
          </div>
          <div className="mt-10 grid border-y border-white/15 sm:grid-cols-2">
            {PLEDGES.map((p) => (
              <p key={p} className="flex min-h-[68px] items-center gap-3 border-b border-white/15 py-4 text-[14px] font-semibold leading-[1.5] text-white/85 last:border-b-0 sm:odd:border-r sm:odd:pr-6 sm:even:pl-6">
                <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] flex-none" style={{ color: BRIGHT }} aria-hidden />
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== 12 · PROOF (honest) ===================== */}
      <section className="mx-auto max-w-[1280px] border-x border-[#E3E8EE] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="pr-reveal max-w-[760px]">
          <h2 className="pr-type-section">Trust begins where the evidence stays visible.</h2>
          <p className="pr-type-body mt-4 max-w-[600px]" style={{ color: INK2 }}>
            You should be able to inspect the source, the assumptions, and the limits before a number influences your decision.
          </p>
        </div>
        <div className="pr-reveal mt-10 divide-y border-y border-[#CBD5E1]">
          {[
            { Icon: FileText, title: "Traceable numbers", body: "Rates come from CBK publications, provider fact sheets, and official filings so users know what to verify.", ink: INFO, soft: INFO_SOFT, border: "#B7DDF0" },
            { Icon: LineChart, title: "Reviewed assumptions", body: "When figures need checking, we make that clear instead of dressing estimates up as certainty.", ink: AMBER, soft: AMBER_SOFT, border: "#E8CE82" },
            { Icon: Lock, title: "No conflicts", body: "We don't hold money, execute trades, or take commissions on your choices — so nothing bends the numbers.", ink: BRIGHT, soft: GREEN_SOFT, border: "#B9DFC9" }
          ].map(({ Icon, title, body, ink, soft, border }) => (
            <div key={title} className="grid gap-3 py-6 sm:grid-cols-[44px_minmax(180px,0.52fr)_1fr] sm:items-start sm:gap-5">
              <span className="flex h-9 w-9 items-center justify-center border" style={{ color: ink, background: soft, borderColor: border }}>
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="text-[16px] font-bold">{title}</h3>
              <p className="text-[13.5px] leading-[1.55]" style={{ color: INK2 }}>
                {body}
              </p>
            </div>
          ))}
        </div>
        <p className="pr-reveal mt-7 max-w-[560px] text-[13px] leading-[1.6]" style={{ color: INK3 }}>
          PesaRoute does not publish placeholder testimonials. Customer stories will appear only with permission and
          enough context for you to judge them.
        </p>
      </section>

      {/* ===================== 13 · PRICING TEASER ===================== */}
      <section className="border-t border-[#E3E8EE]" style={{ background: PAPER }}>
        <div className="mx-auto max-w-[1280px] border-x border-[#E3E8EE] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="pr-reveal max-w-[760px]">
            <h2 className="pr-type-section">Explore the learning demo at no charge.</h2>
            <p className="pr-type-body mt-4 max-w-[650px] font-semibold" style={{ color: INK }}>
              Try the lessons and decision tools. Paid plans and checkout are not available in this version.
            </p>
          </div>
          <div className="pr-reveal mt-10 grid max-w-[960px] border border-[#CBD5E1] md:grid-cols-2">
            <div className="bg-white p-7 sm:p-9">
              <p className="text-[22px] font-semibold">Free</p>
              <ul className="mt-4 flex flex-col gap-2.5 text-[14px]" style={{ color: INK2 }}>
                {["Learning tracks", "Browse product evidence", "Educational calculators", "Claim warning checks"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" style={{ color: BRIGHT }} aria-hidden /> {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-[#CBD5E1] p-7 text-white md:border-l md:border-t-0 sm:p-9" style={{ background: DEEP }}>
              <p className="text-[22px] font-semibold">Premium: planned, not on sale</p>
              <ul className="mt-4 flex flex-col gap-2.5 text-[14px] text-white/80">
                {["Course and pack contents to be announced", "Prices and access periods not yet set", "No payment or professional booking", "No investment execution"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" style={{ color: "#7DE2B8" }} aria-hidden /> {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="pr-reveal mt-8">
            <Link href="/pricing" className={`${brandBtn} px-7 py-[14px] text-[15.5px]`}>
              See demo access and planned services
            </Link>
          </div>
        </div>
      </section>

      {/* ===================== 14 · FINAL CTA ===================== */}
      <section style={{ background: DEEP }}>
        <div className="pr-reveal mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-[30px] border-x border-white/15 px-5 py-16 sm:px-8 lg:px-12">
          <div>
            <h2 className="pr-type-cta-title text-white">Start with a clear route.</h2>
            <p className="pr-type-body mt-2.5 max-w-[520px] text-white/80">
              No PINs, no pressure - just a calmer way to learn, compare, simulate, and verify before money moves.
            </p>
          </div>
          <Link href={startHref} className="pr-action rounded-[10px] bg-white px-[26px] py-[15px] text-[16px] font-bold transition-colors hover:bg-white/90" style={{ color: DEEP }}>
            Find my route
          </Link>
        </div>
      </section>

      </main>

      {/* ===================== FOOTER ===================== */}
      <footer id="site-footer" style={{ background: CHARCOAL, color: "rgba(255,255,255,0.72)" }}>
        <div className="mx-auto grid max-w-[1200px] gap-9 px-5 pb-10 pt-16 sm:px-8 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <BrandMark routeColor="#fff" dotFill={CHARCOAL} />
              <span className="text-[19px] font-semibold">
                <span className="text-white">Pesa</span>
                <span style={{ color: BRIGHT }}>Route</span>
              </span>
            </div>
            <p className="mt-4 max-w-[300px] text-[13.5px] leading-[1.6] text-white/70">
              The guided money-decision platform for Kenya — learn, compare, simulate, journal, and prepare better
              questions before money moves.
            </p>
            <p className="mt-[18px] text-[12.5px] font-semibold text-white/70">LEARN. SIMULATE. VERIFY FIRST.</p>
          </div>
          {FOOTER_COLS.map((col) => (
            <div key={col.title}>
              <p className="text-[12px] font-bold uppercase text-white/70">{col.title}</p>
              <div className="mt-4 flex flex-col gap-[11px] text-[14px]">
                {col.links.map(([label, href]) => (
                  <Link key={label} href={href} className="inline-flex min-h-11 min-w-11 w-fit items-center text-white/80 transition-colors hover:text-white">
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-white/[0.08]">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-[22px] sm:px-8">
            <p className="max-w-[680px] text-[12.5px] leading-[1.5] text-white/70">
              Educational only. PesaRoute does not hold money, give financial advice, or guarantee returns. Always verify
              rates and terms with the provider or regulator before investing.
            </p>
            <p className="text-[12.5px] text-white/70">© 2026 PesaRoute · pesaroute.co.ke</p>
          </div>
        </div>
      </footer>

      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
    </div>
  );
}
