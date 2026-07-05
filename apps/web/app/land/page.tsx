import type { Metadata } from "next";
import Link from "next/link";

import { Eyebrow, Faq, M, MarketingShell, TrustStrip, brandBtn, outlineBtn } from "../components/marketing";
import { JsonLd, faqJsonLd } from "../lib/seo";

export const metadata: Metadata = {
  title: "Land buying due diligence in Kenya — checklist before you pay",
  description:
    "Verify before you send a land deposit: title search, seller checks, surveyor, lawyer, staged payment. Free checklist + county land data + honest comparisons.",
  alternates: { canonical: "/land" },
  openGraph: {
    title: "Before you pay a land deposit, check the route.",
    description: "Title search, seller verification, surveyor, lawyer, staged payments — a due-diligence route that protects your deposit.",
    url: "/land",
    images: ["/og/og-land.png"]
  }
};

const CHECKS: Array<[string, string]> = [
  ["Title search at the registry", "Confirm the seller actually owns what they're selling — and see cautions, charges, and co-owners."],
  ["Seller identity & history", "Match IDs to the title, meet the real owner, and be wary of sellers in a hurry."],
  ["Licensed surveyor", "Confirm the beacons on the ground match the title — size and position."],
  ["Lawyer-reviewed agreement", "A sale agreement that protects you, reviewed before any money moves."],
  ["Staged payments", "Deposit at signing, balance at transfer — never everything up front."]
];

const FAQ_ITEMS: Array<[string, string]> = [
  ["How do I do a title search in Kenya?", "Through the lands registry (increasingly via the Ardhisasa platform for covered counties). The search shows the registered owner, size, and any cautions or charges. PesaRoute's checklist walks you through it step by step."],
  ["What is a caution on a title?", "A formal warning registered against a title — for example by a family member or lender — that can block a sale. A title with a caution needs a lawyer's eyes before any deposit."],
  ["Is land always a good investment?", "No — and anyone who says it always is, is selling something. Land can appreciate, but it's illiquid, has real holding costs, and carries fraud risk. Compare it honestly against MMFs and T-bills before deciding."],
  ["Can PesaRoute verify a plot for me?", "PesaRoute gives you the checklist, county data, and education — and connects you to verified land lawyers and licensed surveyors for the professional steps. We never handle the transaction itself."],
  ["I'm in the diaspora — can I verify from abroad?", "Much of the route can start remotely: registry searches, document review, and scoped professional engagement. The physical steps (site visit, beacons) are done by licensed professionals you engage — not by relatives on trust alone."]
];

export default function LandLanderPage() {
  return (
    <MarketingShell>
      <JsonLd data={faqJsonLd(FAQ_ITEMS)} />

      {/* hero */}
      <section style={{ background: `linear-gradient(180deg,${M.PAPER} 0%,#fff 80%)` }}>
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 pb-16 pt-[54px] sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-[64px]">
          <div>
            <Eyebrow>Land Decision Safety · Kenya</Eyebrow>
            <h1 className="mt-4 text-[34px] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[46px]">
              Before you pay a land deposit, <span style={{ color: M.ACCENT }}>check the route.</span>
            </h1>
            <p className="mt-4 max-w-[500px] text-[16px] leading-[1.6]" style={{ color: M.INK2 }}>
              Title search, seller verification, surveyor, lawyer, staged payments — a due-diligence route that protects
              your deposit, plus county land data and an honest land-vs-alternatives comparison.
            </p>
            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link href="/land/checklist" className={`${brandBtn} px-6 py-[14px] text-[15.5px]`}>
                Open the land checklist
              </Link>
              <Link href="/land/explore" className={`${outlineBtn} px-5 py-[14px] text-[15.5px]`} style={{ color: M.INK }}>
                Explore county land data
              </Link>
            </div>
            <div className="mt-7">
              <TrustStrip />
            </div>
          </div>

          {/* the risk card — deliberate, educational red */}
          <div className="rounded-[20px] border bg-white p-6 shadow-[0_24px_60px_rgba(11,18,32,0.10)]" style={{ borderColor: "rgba(193,18,31,0.25)" }}>
            <p className="text-[12.5px] font-bold uppercase tracking-[0.08em]" style={{ color: M.RED }}>
              Why this page exists
            </p>
            <ul className="mt-4 flex flex-col gap-3 text-[14.5px] leading-[1.6]" style={{ color: M.INK2 }}>
              <li>Deposits sent before a title search are how most land losses start.</li>
              <li>“The owner is abroad, pay his brother” is a route to a loss, not a plot.</li>
              <li>A genuine seller will never fear a search, a surveyor, or a lawyer.</li>
            </ul>
            <p className="mt-4 rounded-[12px] p-3.5 text-[14px] font-bold" style={{ background: M.PAPER, color: M.INK }}>
              A KES 300,000 deposit deserves at least a week of verification.
            </p>
          </div>
        </div>
      </section>

      {/* checklist preview */}
      <section className="border-t border-[rgba(11,18,32,0.07)] bg-white">
        <div className="mx-auto max-w-[1100px] px-5 py-[70px] sm:px-8">
          <div className="text-center">
            <Eyebrow>The route</Eyebrow>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.025em] sm:text-[34px]">Five checks before any money moves.</h2>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CHECKS.map(([title, body], i) => (
              <div key={title} className="rounded-[16px] border border-[rgba(11,18,32,0.1)] bg-white p-5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-extrabold" style={{ color: M.ACCENT, background: "rgba(12,138,87,0.10)" }}>
                  {i + 1}
                </span>
                <h3 className="mt-3 text-[14.5px] font-bold leading-snug">{title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-[1.5]" style={{ color: M.INK2 }}>
                  {body}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/land/checklist" className={`${brandBtn} px-7 py-[14px] text-[15.5px]`}>
              Start the full checklist
            </Link>
          </div>
        </div>
      </section>

      {/* honest comparison + professional handoff */}
      <section className="border-t border-[rgba(11,18,32,0.07)]" style={{ background: M.PAPER }}>
        <div className="mx-auto grid max-w-[1100px] gap-12 px-5 py-[70px] sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Eyebrow>Stay honest with yourself</Eyebrow>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.025em] sm:text-[32px]">Land vs MMF vs T-bill — compared without romance.</h2>
            <p className="mt-4 max-w-[420px] text-[15px] leading-[1.6]" style={{ color: M.INK2 }}>
              Appreciation is possible; so are holding costs, illiquidity, and years without a buyer. Run the honest
              comparison with your amount before emotion signs the agreement — and when it&rsquo;s serious, bring in a
              verified land lawyer or licensed surveyor through PesaRoute.
            </p>
            <div className="mt-6 flex flex-wrap gap-3.5">
              <Link href="/land/compare" className={`${brandBtn} px-6 py-[13px] text-[15px]`}>
                Compare land vs alternatives
              </Link>
              <Link href="/marketplace/brief" className={`${outlineBtn} px-5 py-[13px] text-[15px]`} style={{ color: M.INK }}>
                Request professional review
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
