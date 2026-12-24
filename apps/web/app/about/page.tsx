import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "../lib/seo";

export const metadata: Metadata = {
  title: "About",
  description:
    "PesaRoute is Kenya's guided money-decision platform: learn, compare, simulate, journal, and get verified professional guidance before money moves. Built Kenya-first.",
  alternates: { canonical: "/about" }
};

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About PesaRoute",
  url: "https://pesaroute.co.ke/about"
};

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <JsonLd data={aboutJsonLd} />
      <p className="text-caption font-semibold uppercase tracking-[0.08em] text-primary">Company</p>
      <h1 className="mt-2 text-title font-bold text-textPrimary">About PesaRoute</h1>
      <p className="mt-3 text-body text-textSecondary">Before you invest, understand the route.</p>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">Why we exist</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          Kenya has more ways to invest than ever — MMFs, T-bills on DhowCSD, SACCOs, chamas, NSE and global stocks,
          land — and more ways to lose money than ever. The gap isn&rsquo;t access anymore; it&rsquo;s <em>clarity before
          commitment</em>. PesaRoute exists to close that gap: a place to learn a product, simulate it with your actual
          amount, record why you decided, and bring in verified professional eyes when the stakes are high — all before
          a single shilling moves.
        </p>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">What we are</h2>
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-body leading-relaxed text-textSecondary">
          <li>A guided decision loop: Learn → Practice → Simulate → Journal → Professional review.</li>
          <li>A Kenyan product catalog with reviewable rates, references, and clear status labels.</li>
          <li>A land due-diligence workflow built for Kenyan land reality.</li>
          <li>A privacy-first tool: ranges welcome, no PINs, scoped sharing, nothing exposed by default.</li>
        </ul>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">What we are not</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          Not a broker, bank, or fund manager. We don&rsquo;t hold money, execute investments, promise returns, or rank
          “best” products. Those boundaries aren&rsquo;t fine print — they&rsquo;re the design (see{" "}
          <Link href="/disclaimers" className="font-semibold text-primary hover:underline">Disclaimers</Link> and{" "}
          <Link href="/methodology" className="font-semibold text-primary hover:underline">Methodology</Link>).
        </p>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">Where we are</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          PesaRoute is in private beta with early Kenyan users — first-jobbers, SACCO members, chamas, land buyers, and
          diaspora investors. If that&rsquo;s you, <Link href="/learn" className="font-semibold text-primary hover:underline">start free</Link>; if
          you&rsquo;re a licensed professional or a property partner, see{" "}
          <Link href="/professional" className="font-semibold text-primary hover:underline">the professional portal</Link> or{" "}
          <Link href="/advertise" className="font-semibold text-primary hover:underline">partner options</Link>.
        </p>
      </section>

      <p className="mt-9 rounded-card border border-border bg-surfaceSubtle p-4 text-small text-textSecondary">
        Questions or corrections: <Link href="/contact" className="font-semibold text-primary hover:underline">contact us</Link>.
      </p>
    </div>
  );
}
