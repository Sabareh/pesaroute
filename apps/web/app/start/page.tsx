import type { Metadata } from "next";
import Link from "next/link";

import { Eyebrow, Faq, M, MarketingShell, TrustStrip, brandBtn, outlineBtn } from "../components/marketing";
import { JsonLd, faqJsonLd } from "../lib/seo";

export const metadata: Metadata = {
  title: "Where to start investing in Kenya",
  description:
    "Pick your amount range and goal — learn, compare and simulate MMFs, T-bills, SACCOs, land and more before you commit. Free, private, no PINs.",
  alternates: { canonical: "/start" },
  openGraph: {
    title: "I have money. Where should I start?",
    description: "Answer two questions — your amount and your goal — and PesaRoute maps the routes Kenyans actually use.",
    url: "/start",
    images: ["/og/og-default.png"]
  }
};

const RANGES: Array<{ id: string; label: string }> = [
  { id: "1k-5k", label: "KES 1k – 5k" },
  { id: "5k-20k", label: "KES 5k – 20k" },
  { id: "20k-100k", label: "KES 20k – 100k" },
  { id: "100k-500k", label: "KES 100k – 500k" },
  { id: "500k-plus", label: "KES 500k+" },
  { id: "private", label: "Prefer not to say" }
];

const GOALS: Array<[string, string]> = [
  ["Emergency fund", "/mmf"],
  ["First investment", "/simulate"],
  ["SACCO / chama money", "/marketplace/products"],
  ["Treasury bills", "/simulate"],
  ["Land", "/land"],
  ["Global stocks", "/learn"]
];

const ROUTE_STEPS: Array<[string, string]> = [
  ["Learn the product", "A short, plain-language track on whatever you picked — MMFs, T-bills, SACCOs, land."],
  ["Simulate your amount", "Real product data, net of fees and tax, with the source named on every rate."],
  ["Save your decision", "A private journal entry — ranges welcome — with a review reminder."],
  ["Get verified eyes", "For serious amounts, request a scoped review from a verified professional."]
];

const FAQ_ITEMS: Array<[string, string]> = [
  ["Do I need to deposit money to use PesaRoute?", "No. PesaRoute never holds or moves money. You learn, compare and simulate first; when you decide to invest, you do it directly with the provider."],
  ["Do you need my M-Pesa PIN or bank login?", "Never. We don't ask for M-Pesa PINs, bank passwords, or broker credentials — and you can use amount ranges instead of exact figures."],
  ["Is KES 5,000 too small to start?", "No. Several Kenyan MMFs accept minimums at or below KES 5,000, and the habits matter more than the amount. Simulate it and see the honest numbers."],
  ["Will you tell me the best investment?", "No — nobody honestly can. We show you the same source-linked facts for every product and help you reason it through. For personal advice, we connect you to verified professionals."]
];

export default function StartPage() {
  return (
    <MarketingShell>
      <JsonLd data={faqJsonLd(FAQ_ITEMS)} />

      {/* hero */}
      <section style={{ background: `linear-gradient(180deg,${M.PAPER} 0%,#fff 80%)` }}>
        <div className="mx-auto max-w-[900px] px-5 pb-14 pt-[54px] text-center sm:px-8 lg:pt-[64px]">
          <Eyebrow>Start here</Eyebrow>
          <h1 className="mt-4 text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[48px]">
            I have money. <span style={{ color: M.ACCENT }}>Where should I start?</span>
          </h1>
          <p className="mx-auto mt-4 max-w-[560px] text-[16.5px] leading-[1.6]" style={{ color: M.INK2 }}>
            Answer two questions — your amount range and your goal — and PesaRoute maps the routes Kenyans actually use,
            with honest numbers.
          </p>

          <div className="mx-auto mt-8 max-w-[680px] rounded-[20px] border border-[rgba(11,18,32,0.1)] bg-white p-6 text-left shadow-[0_16px_40px_rgba(11,18,32,0.07)]">
            <p className="text-[13px] font-bold" style={{ color: M.INK2 }}>
              1 · How much are you working with?
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {RANGES.map((r) => (
                <Link
                  key={r.id}
                  href={`/marketplace/finder?range=${r.id}`}
                  className="rounded-full border border-[rgba(11,18,32,0.14)] bg-white px-3.5 py-2 text-[13.5px] font-bold transition-colors hover:border-[#0C8A57] hover:text-[#0C8A57]"
                  style={{ color: M.INK2 }}
                >
                  {r.label}
                </Link>
              ))}
            </div>
            <p className="mt-5 text-[13px] font-bold" style={{ color: M.INK2 }}>
              2 · Or start from your goal
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {GOALS.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  className="rounded-full px-3.5 py-2 text-[13.5px] font-bold transition-opacity hover:opacity-85"
                  style={{ color: M.ACCENT, background: "rgba(12,138,87,0.10)" }}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-7 flex justify-center">
            <TrustStrip />
          </div>
        </div>
      </section>

      {/* the route */}
      <section className="border-t border-[rgba(11,18,32,0.07)] bg-white">
        <div className="mx-auto max-w-[1000px] px-5 py-[70px] sm:px-8">
          <div className="text-center">
            <Eyebrow>What happens next</Eyebrow>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.025em] sm:text-[34px]">Your amount, walked through the route.</h2>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ROUTE_STEPS.map(([title, body], i) => (
              <div key={title} className="rounded-[16px] border border-[rgba(11,18,32,0.1)] bg-white p-5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-extrabold" style={{ color: M.ACCENT, background: "rgba(12,138,87,0.10)" }}>
                  {i + 1}
                </span>
                <h3 className="mt-3 text-[15.5px] font-bold">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-[1.55]" style={{ color: M.INK2 }}>
                  {body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* privacy + FAQ */}
      <section className="border-t border-[rgba(11,18,32,0.07)]" style={{ background: M.PAPER }}>
        <div className="mx-auto grid max-w-[1100px] gap-12 px-5 py-[70px] sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Eyebrow>Plan privately</Eyebrow>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.025em] sm:text-[32px]">Your money stays your business.</h2>
            <p className="mt-4 max-w-[400px] text-[15px] leading-[1.6]" style={{ color: M.INK2 }}>
              Learn and simulate without exposing your wealth: ranges instead of exact amounts, no PINs or passwords ever,
              and nothing shared with anyone unless you explicitly grant it.
            </p>
            <div className="mt-6 flex flex-wrap gap-3.5">
              <Link href="/marketplace/finder" className={`${brandBtn} px-6 py-[13px] text-[15px]`}>
                Start with my amount
              </Link>
              <Link href="/marketplace/products" className={`${outlineBtn} px-5 py-[13px] text-[15px]`} style={{ color: M.INK }}>
                Explore products
              </Link>
            </div>
          </div>
          <div>
            <h2 className="mb-4 text-[20px] font-extrabold tracking-[-0.02em]">Common questions</h2>
            <Faq items={FAQ_ITEMS} />
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
