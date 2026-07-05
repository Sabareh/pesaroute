import type { Metadata } from "next";
import Link from "next/link";

import { Eyebrow, Faq, M, MarketingShell, TrustStrip, brandBtn, outlineBtn } from "../components/marketing";
import { JsonLd, faqJsonLd } from "../lib/seo";

export const metadata: Metadata = {
  title: "Money Market Funds in Kenya — compare rates & simulate net returns",
  description:
    "Compare Kenyan MMFs on net-after-tax returns, fees and minimums. Source-linked rates with freshness labels. Simulate your amount free — no PIN, no sign-up wall.",
  alternates: { canonical: "/mmf" },
  openGraph: {
    title: "Compare and simulate Kenyan Money Market Funds",
    description: "Gross yield isn't take-home. See net-after-fees-and-tax for the MMFs Kenyans use — sourced and freshness-labelled.",
    url: "/mmf",
    images: ["/og/og-mmf.png"]
  }
};

// Sample figures for layout — clearly labelled on-page; live data comes from the
// marketplace which each CTA links into.
const SAMPLE: Array<{ name: string; gross: string; net: string; min: string }> = [
  { name: "Etica MMF", gross: "13.9%", net: "KES 53,940", min: "KES 100" },
  { name: "Stanbic MMF", gross: "12.8%", net: "KES 53,420", min: "KES 1,000" },
  { name: "CIC MMF", gross: "12.1%", net: "KES 53,150", min: "KES 5,000" }
];

const FAQ_ITEMS: Array<[string, string]> = [
  ["What is a Money Market Fund?", "A collective fund that pools savers' money into short-term, lower-risk instruments like bank deposits and Treasury bills. In Kenya, MMFs are regulated collective investment schemes and typically allow withdrawals within 2–4 working days."],
  ["Why is my take-home lower than the advertised yield?", "Advertised (gross) yield comes before the fund's management fee and the 15% withholding tax on interest. PesaRoute's simulations show the net figure — what actually lands in your pocket."],
  ["Which MMF is best?", "We don't rank a “best” — rates, fees, minimums and service differ, and yesterday's top yield often isn't tomorrow's. We show the same source-linked facts for every fund so you can decide for your situation."],
  ["How fresh are the rates?", "Every rate carries a freshness label and its source (provider fact sheets, CBK publications). When data ages, we say so instead of pretending."],
  ["What's the minimum to start?", "It varies by fund — some accept KES 100, many sit between KES 1,000 and 5,000. The comparison table shows each fund's minimum."]
];

export default function MmfPage() {
  return (
    <MarketingShell>
      <JsonLd data={faqJsonLd(FAQ_ITEMS)} />

      {/* hero */}
      <section style={{ background: `linear-gradient(180deg,${M.PAPER} 0%,#fff 80%)` }}>
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 pb-16 pt-[54px] sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-[64px]">
          <div>
            <Eyebrow>Money Market Funds · Kenya</Eyebrow>
            <h1 className="mt-4 text-[34px] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[46px]">
              Compare and simulate Kenyan <span style={{ color: M.ACCENT }}>Money Market Funds.</span>
            </h1>
            <p className="mt-4 max-w-[500px] text-[16px] leading-[1.6]" style={{ color: M.INK2 }}>
              Gross yield isn&rsquo;t take-home. See net-after-fees-and-tax for the MMFs Kenyans actually use — with the
              source and a freshness label on every number.
            </p>
            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link href="/marketplace/finder" className={`${brandBtn} px-6 py-[14px] text-[15.5px]`}>
                Simulate my amount in MMFs
              </Link>
              <Link href="/marketplace/products" className={`${outlineBtn} px-5 py-[14px] text-[15.5px]`} style={{ color: M.INK }}>
                See all MMFs
              </Link>
            </div>
            <div className="mt-7">
              <TrustStrip />
            </div>
          </div>

          {/* sample comparison */}
          <div className="rounded-[20px] border border-[rgba(11,18,32,0.08)] bg-white p-6 shadow-[0_24px_60px_rgba(11,18,32,0.10)]">
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-bold">Net value · KES 50,000 · 12 months</p>
              <span className="rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase" style={{ color: M.INK3, background: "rgba(11,18,32,0.06)" }}>
                Sample
              </span>
            </div>
            <table className="mt-4 w-full text-left text-[13.5px]">
              <thead>
                <tr style={{ color: M.INK3 }}>
                  <th className="pb-2 font-semibold">Fund</th>
                  <th className="pb-2 font-semibold">Gross</th>
                  <th className="pb-2 font-semibold">Net after tax</th>
                  <th className="pb-2 font-semibold">Min</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE.map((row) => (
                  <tr key={row.name} className="border-t border-[rgba(11,18,32,0.08)]">
                    <td className="py-2.5 font-bold">{row.name}</td>
                    <td className="py-2.5" style={{ color: M.INK2 }}>
                      {row.gross}
                    </td>
                    <td className="py-2.5 font-extrabold" style={{ color: M.ACCENT }}>
                      {row.net}
                    </td>
                    <td className="py-2.5" style={{ color: M.INK2 }}>
                      {row.min}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3.5 border-t border-[rgba(11,18,32,0.08)] pt-3 text-[11.5px] leading-[1.5]" style={{ color: M.INK3 }}>
              Illustrative sample — live rates, fees and minimums are in the marketplace with per-fund sources and
              freshness labels. Educational estimate, not advice.
            </p>
          </div>
        </div>
      </section>

      {/* how the numbers work */}
      <section className="border-t border-[rgba(11,18,32,0.07)] bg-white">
        <div className="mx-auto max-w-[1100px] px-5 py-[70px] sm:px-8">
          <div className="text-center">
            <Eyebrow>How we compute it</Eyebrow>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.025em] sm:text-[34px]">Gross yield → your pocket, honestly.</h2>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {[
              ["Start from the published rate", "Each fund's latest yield, taken from its fact sheet or official publication — the source is named."],
              ["Subtract fees and tax", "The fund's management fee and Kenya's 15% withholding tax on interest come off before you see a result."],
              ["Label the freshness", "Every rate carries a freshness stamp. Aging data is flagged, never silently reused."]
            ].map(([title, body], i) => (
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
          <p className="mx-auto mt-8 max-w-[620px] rounded-[14px] border border-[rgba(11,18,32,0.1)] p-4 text-center text-[14px] font-semibold" style={{ background: M.PAPER, color: M.INK }}>
            We never pick a “best” fund. You see the same honest facts for every MMF — full method on the{" "}
            <Link href="/methodology" className="underline" style={{ color: M.ACCENT }}>
              methodology page
            </Link>
            .
          </p>
        </div>
      </section>

      {/* learn + FAQ */}
      <section className="border-t border-[rgba(11,18,32,0.07)]" style={{ background: M.PAPER }}>
        <div className="mx-auto grid max-w-[1100px] gap-12 px-5 py-[70px] sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Eyebrow>Learn first</Eyebrow>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.025em] sm:text-[32px]">The MMF track — free.</h2>
            <p className="mt-4 max-w-[400px] text-[15px] leading-[1.6]" style={{ color: M.INK2 }}>
              How MMFs work, what the yield really means, withdrawal timelines, and how to read a fact sheet — in short,
              plain-language lessons. Then save your decision to a private journal.
            </p>
            <div className="mt-6 flex flex-wrap gap-3.5">
              <Link href="/learn" className={`${brandBtn} px-6 py-[13px] text-[15px]`}>
                Start the MMF track
              </Link>
              <Link href="/marketplace/compare" className={`${outlineBtn} px-5 py-[13px] text-[15px]`} style={{ color: M.INK }}>
                Compare funds side by side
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
