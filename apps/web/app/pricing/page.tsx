import type { Metadata } from "next";
import Link from "next/link";

// Real /pricing page (the homepage nav previously 404'd here). Feature-honest:
// current KES prices are set server-side and shown at checkout in the app, so
// this page describes tiers without inventing numbers.
export const metadata: Metadata = {
  title: "Pricing",
  description:
    "PesaRoute is free to learn and browse. Premium unlocks unlimited simulations, advanced tracks, the private journal, watchlists, and professional review prep. Paid via M-Pesa.",
  alternates: { canonical: "/pricing" }
};

const TIERS: Array<{
  name: string;
  tagline: string;
  features: string[];
  cta: { label: string; href: string };
  premium?: boolean;
}> = [
  {
    name: "Free",
    tagline: "Learn and explore — no account walls for the basics.",
    features: [
      "Basic learning tracks with XP and streaks",
      "Browse every product with sources & freshness",
      "Limited simulations",
      "Scam checker",
      "Land safety overview"
    ],
    cta: { label: "Start free", href: "/learn" }
  },
  {
    name: "Premium",
    tagline: "For when a real decision is on the table.",
    features: [
      "Unlimited product simulations & comparisons",
      "Advanced tracks and premium checklists",
      "Private journal with review reminders",
      "Watchlists with rate-change alerts",
      "Professional review preparation"
    ],
    cta: { label: "Get started", href: "/learn" },
    premium: true
  },
  {
    name: "One-off packs",
    tagline: "Pay once for a single serious moment.",
    features: [
      "Land due-diligence deep checklist",
      "Professional review sessions",
      "Chama decision workshop pack"
    ],
    cta: { label: "See packs in the app", href: "/learn" }
  }
];

const FAQ: Array<[string, string]> = [
  ["How do I pay?", "Via M-Pesa inside the app — an STK prompt to your own phone. We never ask for your M-Pesa PIN; you approve the payment on your handset like any other till payment."],
  ["Where do I see exact KES prices?", "Current prices for Premium and packs are always shown at checkout in the app before you approve anything."],
  ["Can I cancel?", "Yes — Premium is billed per period with no lock-in. Cancel anytime and keep access until the period ends."],
  ["Does paying change the numbers I see?", "Never. Free and Premium users see the same source-linked rates and the same honest comparisons. Premium adds tools, not different truths."]
];

export default function PricingPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
      <p className="text-caption font-semibold uppercase tracking-[0.08em] text-primary">Pricing</p>
      <h1 className="mt-2 text-title font-bold text-textPrimary">Free to learn. Premium when you&apos;re deciding.</h1>
      <p className="mt-3 max-w-2xl text-body text-textSecondary">
        Spend less than a lunch before you risk a salary. PesaRoute never holds your money — Premium simply unlocks the
        deeper decision tools.
      </p>

      <div className="mt-9 grid gap-5 md:grid-cols-3">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`relative flex flex-col rounded-panel border bg-surface p-6 shadow-card ${tier.premium ? "border-gold/60 border-2" : "border-border"}`}
          >
            {tier.premium ? (
              <span className="absolute -top-3 left-6 rounded-pill bg-gold px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.05em] text-white">
                Premium
              </span>
            ) : null}
            <h2 className="text-subhead font-bold text-textPrimary">{tier.name}</h2>
            <p className="mt-1.5 text-small text-textSecondary">{tier.tagline}</p>
            <ul className="mt-5 flex flex-1 flex-col gap-2.5">
              {tier.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-small text-textSecondary">
                  <span aria-hidden className="mt-[3px] inline-block h-3.5 w-3.5 flex-none rounded-full bg-greenSoft text-center text-[9px] font-bold leading-[14px] text-primary">
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href={tier.cta.href}
              className={`mt-6 inline-flex items-center justify-center rounded-control px-4 py-2.5 text-small font-bold transition ${
                tier.premium ? "bg-primary text-white hover:bg-primaryStrong" : "border border-borderStrong bg-surface text-textPrimary hover:bg-surfaceSubtle"
              }`}
            >
              {tier.cta.label}
            </Link>
          </div>
        ))}
      </div>

      <p className="mt-6 rounded-card border border-border bg-surfaceSubtle p-4 text-small text-textSecondary">
        Current KES prices for Premium and packs are shown at checkout in the app (paid via M-Pesa STK prompt — we never
        ask for your PIN). Professionals have separate listing subscriptions — see{" "}
        <Link href="/advertise" className="font-semibold text-primary hover:underline">
          partner options
        </Link>
        .
      </p>

      <h2 className="mt-12 text-heading font-bold text-textPrimary">Questions</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {FAQ.map(([q, a]) => (
          <div key={q} className="rounded-card border border-border bg-surface p-5 shadow-card">
            <h3 className="text-small font-bold text-textPrimary">{q}</h3>
            <p className="mt-1.5 text-small leading-relaxed text-textSecondary">{a}</p>
          </div>
        ))}
      </div>

      <p className="mt-10 text-caption text-textTertiary">
        Educational only. PesaRoute does not hold money, give financial advice, or guarantee returns. Paying for Premium
        never changes product data, rates, or comparisons.
      </p>
    </div>
  );
}
