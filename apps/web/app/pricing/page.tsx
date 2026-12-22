import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import TopicArt from "../components/TopicArt";
import ColorRibbon from "../components/ColorRibbon";

export const metadata: Metadata = {
  title: "Pricing and demo access",
  description: "Explore PesaRoute's educational demo. Paid plans, checkout, and professional bookings are not available yet.",
  alternates: { canonical: "/pricing" }
};

const AVAILABLE = [
  ["Money Foundations", "Work through goals, emergency access, risk, and provider checks.", "/learn/tracks/money-foundations"],
  ["Money Market Funds", "Read the lessons and practise interpreting product terms.", "/learn/tracks/money-market-funds"],
  ["Calculators and comparisons", "Test assumptions and inspect missing evidence alongside published figures.", "/simulate"],
  ["Claim checks", "Check a pitch for known warning phrases; no result establishes that an offer is safe.", "/check"],
  ["Land preparation", "Organise the questions and documents behind a land decision.", "/land"]
];

export default function PricingPage() {
  return <div className="pr-page-container py-8">
    <header className="border-b border-border">
      <h1 className="pr-page-title">Explore the demo at no charge.</h1>
      <p className="mt-3 max-w-2xl text-body text-ink2">PesaRoute is in its demo stage. There is no paid subscription, checkout, or money movement in this version. Some saved personal activity requires sign-in.</p>
      <ColorRibbon variant="accent" tone="warm" />
    </header>
    <section className="py-8" aria-labelledby="available-title">
      <h2 id="available-title" className="text-heading text-ink">Try the current learning experience</h2>
      <div className="mt-4 divide-y divide-border border-y border-border">
        {AVAILABLE.map(([title, body, href]) => <Link key={href} href={href} className="grid min-h-20 grid-cols-[80px_minmax(0,1fr)_20px] items-center gap-4 py-5 sm:grid-cols-[180px_minmax(0,1fr)_24px] sm:gap-6">
          <TopicArt subject={title} className="aspect-square sm:aspect-[3/2]" />
          <div><h3 className="text-subhead text-ink">{title}</h3><p className="mt-1 text-small text-ink2">{body}</p></div>
          <ArrowRight className="h-5 w-5 text-primary" aria-hidden />
        </Link>)}
      </div>
    </section>
    <section className="pr-diagonal-section pr-diagonal-cool">
      <h2 className="text-heading text-ink">Paid learning is not on sale yet.</h2>
      <p className="mt-3 max-w-3xl text-body text-ink2">Premium courses and learning packs are planned. Their contents, KES prices, access periods, and cancellation terms have not been announced. Labels such as Premium in the demo do not mean you can purchase access today.</p>
      <p className="mt-3 max-w-3xl text-small text-ink2">M-Pesa payments, professional booking, and paid review sessions are unavailable. You will not be asked for payment credentials here.</p>
    </section>
    <p className="mt-8 text-small text-ink3">Educational decision support only. PesaRoute does not select investments for you or guarantee returns.</p>
  </div>;
}
