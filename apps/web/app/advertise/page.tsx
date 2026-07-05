"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, Building2, CheckCircle2, ChevronDown, Eye, Landmark, MapPin, PauseCircle, ShieldCheck, Users } from "lucide-react";

// Advertiser / partner acquisition page. Like the homepage, this is a fixed-light
// marketing surface rendered standalone (AppFrame chrome is suppressed on
// "/advertise"), so it uses the design's literal palette (blue MaliPrime + Manrope)
// rather than theme-aware tokens. It explains PesaRoute's Sponsored-listing model
// for property advertisers and collects partner enquiries. No live payment/checkout
// is wired — "Become a partner" leads to an enquiry the team follows up on.
const FONT = "'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const ACCENT = "#0C8A57"; // --c-primary (Kenya Green)
const NAVY = "#0B1220"; // --c-surfaceInk (charcoal chrome)
const INK = "#0B1220";
const INK2 = "#4D5A57";
const INK3 = "#74807C";
const WARN = "#A16207"; // readable amber (Sponsored tag)

const NAV_LINKS: Array<[string, string]> = [
  ["Why advertise", "#why"],
  ["How it works", "#how"],
  ["Placement", "#placement"],
  ["FAQ", "#faq"]
];

const STATS: Array<[string, string]> = [
  ["High-intent", "Users researching before they buy"],
  ["47", "Counties you can target"],
  ["Labelled", "Every paid listing marked Sponsored"],
  ["From 4,500", "KES / county / month"]
];

const WHY: Array<{ Icon: typeof Eye; title: string; body: string }> = [
  { Icon: Eye, title: "High-intent audience", body: "PesaRoute users are actively learning, simulating and comparing before they commit — not idly scrolling. Your listing meets them at decision time." },
  { Icon: MapPin, title: "County-level targeting", body: "Show your plots and units to people researching that exact county — Kiambu land to Kiambu buyers, with no wasted reach." },
  { Icon: ShieldCheck, title: "Transparent by design", body: "Every paid listing is clearly labelled Sponsored. Honest placement earns trust — and trust is what converts serious buyers." },
  { Icon: PauseCircle, title: "Flexible, no lock-in", body: "Pay per county placement and pause anytime. Scale up in peak seasons, pause the moment you sell out." }
];

const STEPS: Array<[string, string, string]> = [
  ["01", "Verify your business", "Submit your KRA PIN, business registration, and title proof for the plots you list. Only verified partners go live."],
  ["02", "Create a listing", "Add location, price, photos, and an indicative yield. We publish it with a clear Sponsored tag."],
  ["03", "Target by county", "Choose the counties where your buyers are searching. Pay per placement and pause anytime."]
];

const PLACEMENTS: Array<{ id: string; label: string }> = [
  { id: "land-kiambu", label: "Land · Kiambu" },
  { id: "apartments-nairobi", label: "Apartments · Nairobi" },
  { id: "land-nakuru", label: "Land · Nakuru" },
  { id: "sacco-machakos", label: "SACCO plots · Machakos" }
];
const PER_PLACEMENT = 4500;

const WHO: Array<{ Icon: typeof Landmark; title: string; body: string }> = [
  { Icon: Landmark, title: "Land sellers", body: "List verified plots with title proof." },
  { Icon: Building2, title: "Property developers", body: "Promote apartments and off-plan units." },
  { Icon: Users, title: "SACCOs & chamas", body: "Reach members researching land." },
  { Icon: BadgeCheck, title: "Verified agents", body: "Represent sellers with clear disclosure." }
];

const FAQ: Array<[string, string]> = [
  ["What does “Sponsored” mean?", "It is clearly-labelled paid placement. Being Sponsored never changes a product’s data, rate, risk score, or where it appears in a factual comparison — users always see the same source-linked facts."],
  ["What do I need to get verified?", "Your KRA PIN, business registration, and title proof for any land you list. This keeps the marketplace trustworthy for buyers."],
  ["How does county targeting work?", "You choose the counties you want to appear in. People researching land or property in those counties see your Sponsored listing alongside the educational content."],
  ["Can I pause or stop?", "Yes — placement is month-to-month per county. Pause anytime; you are only billed for active placements."],
  ["Do you guarantee sales or leads?", "No. We provide labelled placement in front of a high-intent audience — we never guarantee returns, leads, or sales, and we never rank a “best” listing."],
  ["How much does it cost?", "Placement starts from KES 4,500 per county per month. Multi-county and seasonal packages are available — talk to us for volume."]
];

const CATEGORIES = ["Land", "Apartments / units", "SACCO / chama plots", "Agent (on behalf of a seller)", "Other"];

function BrandMark({ routeColor }: { routeColor: string }) {
  return (
    <svg width="32" height="37" viewBox="0 0 52 60" fill="none" aria-hidden>
      <path d="M26 4 L46 11 V30 C46 44 37 53 26 56 C15 53 6 44 6 30 V11 Z" fill="none" stroke={ACCENT} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M19 47 C19 39.5 33 40 33 31 C33 23.5 20 24.5 22.5 16.5" fill="none" stroke={routeColor} strokeWidth="6.6" strokeLinecap="round" />
      <path d="M14.5 49 L23 49 L21 41 L16.5 41 Z" fill={routeColor} />
      <circle cx="30.5" cy="15" r="4.6" fill={NAVY} stroke={ACCENT} strokeWidth="2.4" />
    </svg>
  );
}

export default function AdvertisePage() {
  const [selected, setSelected] = useState<string[]>(["land-kiambu"]);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [form, setForm] = useState({ business: "", contact: "", email: "", phone: "", category: CATEGORIES[0], counties: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const estimate = useMemo(() => Math.max(1, selected.length) * PER_PLACEMENT, [selected]);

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

  // Pre-fill the enquiry when arriving from a county context (e.g. the Land map
  // "Become a partner" button links to /advertise?county=Kiambu).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const county = new URLSearchParams(window.location.search).get("county");
    if (county) setForm((f) => ({ ...f, counties: county }));
  }, []);

  function togglePlacement(id: string) {
    setSelected((cur) => {
      if (cur.includes(id)) return cur.length === 1 ? cur : cur.filter((x) => x !== id); // keep at least one
      return [...cur, id];
    });
  }

  const brandBtn = "inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0C8A57] font-bold text-white transition-colors hover:bg-[#0A6E46]";
  const fieldCls = "mt-1.5 w-full rounded-[10px] border border-[rgba(11,18,32,0.14)] bg-white px-3.5 py-3 text-[15px] outline-none transition-colors focus:border-[#0C8A57]";
  const labelCls = "block text-[13px] font-bold";

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: FONT, color: INK }}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      {/* ===================== NAV ===================== */}
      <header className="sticky top-0 z-50 border-b border-[rgba(17,17,15,0.08)] bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-5 px-5 sm:px-8">
          <Link href="/" className="flex items-center" aria-label="PesaRoute home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/pesaroute-logo.png?v=4" alt="PesaRoute" className="h-8 w-auto" />
          </Link>
          <span className="hidden rounded-full border border-[rgba(12,138,87,0.25)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.04em] sm:inline-flex" style={{ color: ACCENT, background: "rgba(12,138,87,0.08)" }}>
            For partners
          </span>
          <nav className="ml-2 hidden items-center gap-[22px] lg:flex">
            {NAV_LINKS.map(([label, href]) => (
              <a key={label} href={href} className="text-[14.5px] font-semibold transition-colors hover:text-[#0C8A57]" style={{ color: "#3C4858" }}>
                {label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <Link href="/" className="hidden whitespace-nowrap text-[14.5px] font-bold transition-colors hover:text-[#0C8A57] sm:inline" style={{ color: INK }}>
              For investors
            </Link>
            <a href="#partner" className={`${brandBtn} whitespace-nowrap px-5 py-[11px] text-[14.5px]`}>
              Become a partner
            </a>
          </div>
        </div>
      </header>

      {/* ===================== HERO ===================== */}
      <section style={{ background: "linear-gradient(180deg,#F5F7F2 0%,#fff 72%)" }}>
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 pb-[72px] pt-[60px] sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-[72px]">
          <div>
            <span className="pr-anim inline-flex items-center gap-2 rounded-full px-3.5 py-[7px] text-[12.5px] font-bold uppercase tracking-[0.04em]" style={{ color: ACCENT, background: "rgba(12,138,87,0.10)" }}>
              Advertise on PesaRoute
            </span>
            <h1 className="pr-anim pr-anim-d1 mt-5 text-[38px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[54px]">
              Reach Kenyans who are
              <br />
              <span style={{ color: ACCENT }}>ready to invest.</span>
            </h1>
            <p className="pr-anim pr-anim-d2 mt-5 max-w-[500px] text-[17px] leading-[1.6]" style={{ color: INK2 }}>
              PesaRoute buyers learn, simulate and compare before they commit real money. Put your verified plots and units
              in front of that high-intent audience — with clear Sponsored labelling and county-level targeting.
            </p>
            <div className="pr-anim pr-anim-d3 mt-[30px] flex flex-wrap items-center gap-3.5">
              <a href="#partner" className={`${brandBtn} px-[26px] py-[15px] text-[16px]`}>
                Become a partner <ArrowRight className="h-[18px] w-[18px]" aria-hidden />
              </a>
              <a href="#placement" className="inline-flex items-center gap-2.5 rounded-[10px] border-[1.5px] border-[rgba(11,18,32,0.16)] bg-white px-[22px] py-[15px] text-[16px] font-bold transition-colors hover:border-[rgba(11,18,32,0.32)]" style={{ color: INK }}>
                See placement pricing
              </a>
            </div>
            <div className="pr-anim pr-anim-d4 mt-[30px] flex flex-wrap gap-x-[22px] gap-y-2.5">
              {["Verified businesses only", "Sponsored is always labelled", "Pause anytime"].map((t) => (
                <span key={t} className="inline-flex items-center gap-2 text-[13.5px] font-semibold" style={{ color: "#3C4858" }}>
                  <CheckCircle2 className="h-[17px] w-[17px]" style={{ color: ACCENT }} aria-hidden />
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* sample Sponsored listing card — shows advertisers what buyers see */}
          <div className="pr-anim-card pr-card-hover rounded-[20px] border border-[rgba(11,18,32,0.08)] bg-white p-[18px] shadow-[0_24px_60px_rgba(11,18,32,0.12)]">
            <div className="relative h-[150px] overflow-hidden rounded-[14px]" style={{ background: "linear-gradient(135deg,#0B3D2A 0%,#0C8A57 100%)" }}>
              <svg viewBox="0 0 400 150" className="absolute inset-0 h-full w-full opacity-30" fill="none" stroke="#fff" strokeWidth="1.5" aria-hidden>
                <path d="M0 110 L80 96 L160 118 L240 84 L320 104 L400 74" />
                <path d="M40 150 L40 40 M120 150 L120 62 M200 150 L200 30 M280 150 L280 70 M360 150 L360 46" opacity="0.5" />
              </svg>
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.04em]" style={{ color: WARN, background: "rgba(255,255,255,0.92)" }}>
                Sponsored
              </span>
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                <MapPin className="h-3 w-3" aria-hidden /> Kiambu
              </span>
            </div>
            <div className="mt-3.5 px-1">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[17px] font-extrabold tracking-[-0.01em]">3.5-acre plot · Ruiru</h3>
                <p className="whitespace-nowrap text-[17px] font-extrabold" style={{ color: ACCENT }}>KES 4.2M</p>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {["Title deed ready", "45 min from CBD", "Water & power"].map((t) => (
                  <span key={t} className="rounded-full border border-[rgba(11,18,32,0.1)] px-2.5 py-1 text-[11.5px] font-semibold" style={{ color: INK2 }}>
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-3.5 flex items-center justify-between border-t border-[rgba(11,18,32,0.08)] pt-3">
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: ACCENT }}>
                  <BadgeCheck className="h-4 w-4" aria-hidden /> Verified business
                </span>
                <span className="text-[12px]" style={{ color: INK3 }}>Indicative yield ~7% · not advice</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== STAT STRIP ===================== */}
      <section className="border-y border-[rgba(17,17,15,0.07)] bg-white">
        <div className="pr-reveal mx-auto grid max-w-[1200px] grid-cols-2 gap-6 px-5 py-[34px] sm:px-8 md:grid-cols-4">
          {STATS.map(([big, small]) => (
            <div key={small}>
              <p className="text-[26px] font-extrabold tracking-[-0.02em] sm:text-[30px]">{big}</p>
              <p className="mt-[5px] text-[13.5px]" style={{ color: INK2 }}>{small}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== WHY ===================== */}
      <section id="why" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-[84px] sm:px-8">
        <div className="pr-reveal mx-auto max-w-[640px] text-center">
          <p className="text-[12.5px] font-bold uppercase tracking-[0.1em]" style={{ color: ACCENT }}>Why advertise here</p>
          <h2 className="mt-3 text-[32px] font-extrabold tracking-[-0.025em] sm:text-[38px]">Reach buyers at decision time</h2>
          <p className="mt-3.5 text-[16px] leading-[1.6]" style={{ color: INK2 }}>
            Not a noisy billboard — a trusted place where serious Kenyan investors do their homework before they buy.
          </p>
        </div>
        <div className="pr-reveal mt-[46px] grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map(({ Icon, title, body }) => (
            <div key={title} className="pr-card-hover rounded-[18px] border border-[rgba(11,18,32,0.1)] bg-white p-[26px]">
              <span className="flex h-12 w-12 items-center justify-center rounded-[13px]" style={{ background: "rgba(12,138,87,0.10)", color: ACCENT }}>
                <Icon className="h-6 w-6" aria-hidden />
              </span>
              <h3 className="mt-[18px] text-[17px] font-bold">{title}</h3>
              <p className="mt-[7px] text-[13.5px] leading-[1.55]" style={{ color: INK2 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== HOW IT WORKS + PLACEMENT CARD ===================== */}
      <section id="how" className="scroll-mt-16 border-t border-[rgba(17,17,15,0.07)]" style={{ background: "#F5F7F2" }}>
        <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-[84px] sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <p className="text-[12.5px] font-bold uppercase tracking-[0.1em]" style={{ color: ACCENT }}>How it works</p>
            <h2 className="mt-3 text-[32px] font-extrabold tracking-[-0.025em] sm:text-[38px]">Live in three steps</h2>
            <div className="pr-reveal mt-9 flex flex-col gap-5">
              {STEPS.map(([num, title, body]) => (
                <div key={num} className="flex gap-4">
                  <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full text-[14px] font-extrabold" style={{ color: ACCENT, background: "rgba(12,138,87,0.10)" }}>
                    {Number(num)}
                  </span>
                  <div>
                    <h3 className="text-[17px] font-bold">{title}</h3>
                    <p className="mt-[5px] max-w-[420px] text-[14px] leading-[1.55]" style={{ color: INK2 }}>{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* interactive placement / estimate card */}
          <div id="placement" className="pr-reveal scroll-mt-20 self-start rounded-[20px] border border-[rgba(11,18,32,0.1)] bg-white p-6 shadow-[0_16px_40px_rgba(11,18,32,0.08)]">
            <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: INK3 }}>Placement</p>
            <p className="mt-1.5 text-[14px] leading-[1.5]" style={{ color: INK2 }}>Pick the counties &amp; categories your buyers search. Toggle to estimate.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {PLACEMENTS.map((p) => {
                const on = selected.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlacement(p.id)}
                    aria-pressed={on}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-bold transition-colors"
                    style={on ? { color: "#fff", background: ACCENT, borderColor: ACCENT } : { color: INK2, background: "#fff", borderColor: "rgba(11,18,32,0.14)" }}
                  >
                    {on ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <span className="text-[15px] leading-none">+</span>}
                    {p.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex items-end justify-between border-t border-[rgba(11,18,32,0.08)] pt-5">
              <div>
                <p className="text-[12.5px]" style={{ color: INK3 }}>Est. from</p>
                <p className="text-[30px] font-extrabold tracking-[-0.02em]">
                  KES {estimate.toLocaleString("en-KE")}
                  <span className="text-[14px] font-semibold" style={{ color: INK3 }}> /mo</span>
                </p>
              </div>
              <span className="rounded-full px-2.5 py-1 text-[11.5px] font-bold" style={{ color: ACCENT, background: "rgba(12,138,87,0.10)" }}>
                {selected.length} {selected.length === 1 ? "placement" : "placements"}
              </span>
            </div>
            <a href="#partner" className={`${brandBtn} mt-4 w-full px-5 py-[13px] text-[15px]`}>
              Become a partner <ArrowRight className="h-[17px] w-[17px]" aria-hidden />
            </a>
            <p className="mt-2.5 text-center text-[11.5px]" style={{ color: INK3 }}>Month-to-month · pause anytime · no lock-in</p>
          </div>
        </div>
      </section>

      {/* ===================== INTEGRITY BAND ===================== */}
      <section className="relative overflow-hidden" style={{ background: NAVY }}>
        <div className="pr-reveal relative mx-auto max-w-[1200px] px-5 py-[76px] sm:px-8">
          <div className="max-w-[680px]">
            <p className="text-[12.5px] font-bold uppercase tracking-[0.16em] text-white/50">Sponsored, never disguised</p>
            <h2 className="mt-3.5 text-[30px] font-extrabold tracking-[-0.03em] text-white sm:text-[40px]">
              Paid placement never bends the facts<span style={{ color: ACCENT }}>.</span>
            </h2>
            <p className="mt-4 max-w-[600px] text-[16.5px] leading-[1.6] text-white/70">
              PesaRoute is trusted because the numbers are honest. Advertising is clearly labelled Sponsored, and it never
              changes a product’s data, rate, risk score, or its position in a factual comparison. We never rank a
              “best” listing — buyers always see the same source-linked truth. That integrity is exactly why your
              placement is worth more here.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              {["Always labelled Sponsored", "Data & rates unchanged", "No “best” rankings — ever"].map((t) => (
                <span key={t} className="inline-flex items-center gap-2 text-[14px] font-semibold text-white/85">
                  <ShieldCheck className="h-[18px] w-[18px]" style={{ color: ACCENT }} aria-hidden />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================== WHO IT'S FOR ===================== */}
      <section className="mx-auto max-w-[1200px] px-5 py-[84px] sm:px-8">
        <div className="pr-reveal flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[12.5px] font-bold uppercase tracking-[0.1em]" style={{ color: ACCENT }}>Who it&apos;s for</p>
            <h2 className="mt-3 text-[32px] font-extrabold tracking-[-0.025em] sm:text-[38px]">Built for property partners</h2>
          </div>
          <p className="max-w-[380px] text-[15.5px] leading-[1.6]" style={{ color: INK2 }}>
            If you sell verified land or property to Kenyan investors, this is your channel.
          </p>
        </div>
        <div className="pr-reveal mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHO.map(({ Icon, title, body }) => (
            <div key={title} className="pr-card-hover rounded-[18px] border border-[rgba(11,18,32,0.1)] bg-white p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-[12px]" style={{ background: "rgba(12,138,87,0.10)", color: ACCENT }}>
                <Icon className="h-[22px] w-[22px]" aria-hidden />
              </span>
              <h3 className="mt-4 text-[16.5px] font-bold">{title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-[1.55]" style={{ color: INK2 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== FAQ ===================== */}
      <section id="faq" className="scroll-mt-16 border-t border-[rgba(17,17,15,0.07)]" style={{ background: "#F5F7F2" }}>
        <div className="mx-auto max-w-[820px] px-5 py-[84px] sm:px-8">
          <div className="pr-reveal text-center">
            <p className="text-[12.5px] font-bold uppercase tracking-[0.1em]" style={{ color: ACCENT }}>FAQ</p>
            <h2 className="mt-3 text-[32px] font-extrabold tracking-[-0.025em] sm:text-[38px]">Questions, answered</h2>
          </div>
          <div className="pr-reveal mt-10 flex flex-col gap-3">
            {FAQ.map(([q, a], i) => {
              const open = faqOpen === i;
              return (
                <div key={q} className="rounded-[14px] border border-[rgba(11,18,32,0.1)] bg-white">
                  <button
                    type="button"
                    onClick={() => setFaqOpen(open ? null : i)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 px-5 py-[18px] text-left"
                  >
                    <span className="text-[15.5px] font-bold">{q}</span>
                    <ChevronDown className="h-5 w-5 flex-none transition-transform" style={{ color: INK3, transform: open ? "rotate(180deg)" : "none" }} aria-hidden />
                  </button>
                  {open ? <p className="px-5 pb-[18px] text-[14.5px] leading-[1.6]" style={{ color: INK2 }}>{a}</p> : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== PARTNER ENQUIRY ===================== */}
      <section id="partner" className="scroll-mt-16 bg-white">
        <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-[84px] sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div className="pr-reveal">
            <p className="text-[12.5px] font-bold uppercase tracking-[0.1em]" style={{ color: ACCENT }}>Become a partner</p>
            <h2 className="mt-3 text-[32px] font-extrabold tracking-[-0.025em] sm:text-[40px]">Tell us what you list</h2>
            <p className="mt-4 max-w-[440px] text-[16px] leading-[1.6]" style={{ color: INK2 }}>
              Share a few details and our partnerships team will reach out to verify your business and get your first
              listings live. No payment is taken here.
            </p>
            <div className="mt-7 flex flex-col gap-3.5">
              {[
                ["Verified only", "We confirm KRA PIN, registration & title before you go live."],
                ["You stay in control", "Pause, edit or stop county placements anytime."],
                ["Honest by default", "Every listing is labelled Sponsored — no hidden ads."]
              ].map(([t, b]) => (
                <div key={t} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none" style={{ color: ACCENT }} aria-hidden />
                  <div>
                    <p className="text-[14.5px] font-bold">{t}</p>
                    <p className="text-[13.5px] leading-[1.5]" style={{ color: INK2 }}>{b}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pr-reveal rounded-[20px] border border-[rgba(11,18,32,0.1)] bg-white p-6 shadow-[0_16px_40px_rgba(11,18,32,0.08)] sm:p-8">
            {submitted ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full" style={{ background: "rgba(12,138,87,0.12)", color: ACCENT }}>
                  <CheckCircle2 className="h-8 w-8" aria-hidden />
                </span>
                <h3 className="mt-5 text-[22px] font-extrabold tracking-[-0.02em]">Thanks, {form.contact || "partner"}!</h3>
                <p className="mt-2.5 max-w-[360px] text-[15px] leading-[1.6]" style={{ color: INK2 }}>
                  We&apos;ve got your details for <span className="font-bold" style={{ color: INK }}>{form.business || "your business"}</span>. Our partnerships team will reach out
                  within 2 business days to verify and get you set up.
                </p>
                <button type="button" onClick={() => setSubmitted(false)} className="mt-6 text-[14px] font-bold" style={{ color: ACCENT }}>
                  Submit another enquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  // TODO(api): POST to a partner-enquiry endpoint. No backend is wired yet,
                  // so we confirm client-side and the team follows up manually.
                  setSubmitted(true);
                }}
                className="flex flex-col gap-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className={labelCls}>Business name</span>
                    <input required value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} className={fieldCls} placeholder="e.g. Ruiru Gardens Ltd" />
                  </label>
                  <label>
                    <span className={labelCls}>Contact person</span>
                    <input required value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} className={fieldCls} placeholder="Full name" />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className={labelCls}>Email</span>
                    <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={fieldCls} placeholder="you@business.co.ke" />
                  </label>
                  <label>
                    <span className={labelCls}>Phone</span>
                    <input inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={fieldCls} placeholder="07xx xxx xxx" />
                  </label>
                </div>
                <label>
                  <span className={labelCls}>What do you list?</span>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={fieldCls}>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className={labelCls}>Counties of interest</span>
                  <input value={form.counties} onChange={(e) => setForm({ ...form, counties: e.target.value })} className={fieldCls} placeholder="e.g. Kiambu, Nakuru, Machakos" />
                </label>
                <label>
                  <span className={labelCls}>Anything else? <span className="font-medium" style={{ color: INK3 }}>(optional)</span></span>
                  <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${fieldCls} min-h-[92px] resize-y`} placeholder="Tell us about your listings" />
                </label>
                <button type="submit" className={`${brandBtn} mt-1 w-full px-5 py-[14px] text-[15.5px]`}>
                  Request partner access <ArrowRight className="h-[18px] w-[18px]" aria-hidden />
                </button>
                <p className="text-center text-[12px] leading-[1.5]" style={{ color: INK3 }}>
                  By submitting you agree to be contacted about advertising. We never ask for M-Pesa PINs or passwords.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer style={{ background: NAVY, color: "rgba(255,255,255,0.72)" }}>
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-5 pb-8 pt-14 sm:px-8">
          <div className="flex items-center gap-2.5">
            <BrandMark routeColor="#fff" />
            <span className="text-[19px] font-extrabold tracking-[-0.02em]">
              <span className="text-white">Pesa</span>
              <span style={{ color: ACCENT }}>Route</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-x-7 gap-y-2 text-[14px]">
            <Link href="/" className="text-white/72 transition-colors hover:text-white">For investors</Link>
            <a href="#how" className="text-white/72 transition-colors hover:text-white">How it works</a>
            <a href="#faq" className="text-white/72 transition-colors hover:text-white">FAQ</a>
            <Link href="/terms" className="text-white/72 transition-colors hover:text-white">Terms</Link>
          </div>
        </div>
        <div className="border-t border-white/[0.08]">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-[22px] sm:px-8">
            <p className="max-w-[720px] text-[12.5px] leading-[1.5] text-white/45">
              Sponsored placement is clearly labelled and never changes a product&apos;s data, rate, or risk. PesaRoute is
              educational only, does not hold money or give financial advice, and does not guarantee returns, leads, or
              sales. Verify all details with the provider or regulator.
            </p>
            <p className="text-[12.5px] text-white/45">© 2026 PesaRoute · pesaroute.co.ke</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
