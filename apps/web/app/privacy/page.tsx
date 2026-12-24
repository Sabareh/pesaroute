import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy — plan privately, share only when ready",
  description:
    "PesaRoute's privacy promises in plain language: no M-Pesa PIN, no bank passwords, range-based amounts, scoped sharing with professionals, and no money handling — ever.",
  alternates: { canonical: "/privacy" }
};

const PROMISES: Array<[string, string]> = [
  ["We never ask for your M-Pesa PIN", "Not at signup, not at checkout, not ever. Premium payments use an M-Pesa STK prompt that you approve on your own handset."],
  ["We never ask for bank or broker credentials", "PesaRoute has no connection to your bank, broker, or SACCO accounts, and never requests logins for them."],
  ["Ranges instead of exact amounts", "Everywhere an amount appears — simulations, journal, professional sharing — you can use a range (e.g. KES 20k–100k) or choose “Prefer not to say”."],
  ["Private by default", "Your journal, portfolio mirror, and simulations are yours alone. Nothing is visible to professionals, providers, or other users unless you explicitly grant it."],
  ["Scoped, expiring sharing", "When you request a professional review, you choose exactly which scopes they see (e.g. goals and a range — not balances). Access expires automatically and you can revoke it anytime."],
  ["We never hold or move money", "PesaRoute is educational. We do not take deposits, execute investments, or act as a broker or fund manager."]
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <p className="text-caption font-semibold uppercase tracking-[0.08em] text-primary">Trust</p>
      <h1 className="mt-2 text-title font-bold text-textPrimary">Privacy</h1>
      <p className="mt-3 text-body text-textSecondary">
        Plan privately. Share only when ready. These are the promises the product is built around — in plain language,
        not legal fog.
      </p>

      <div className="mt-7 flex flex-col gap-3">
        {PROMISES.map(([title, body]) => (
          <div key={title} className="rounded-card border border-border bg-surface p-4 shadow-card">
            <h2 className="text-small font-bold text-textPrimary">{title}</h2>
            <p className="mt-1 text-small leading-relaxed text-textSecondary">{body}</p>
          </div>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="text-heading font-bold text-textPrimary">What we do store</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          If you create an account: your login details, learning progress (XP, streaks, completed lessons), and anything
          you deliberately save — journal entries, portfolio mirror items, watchlists. Anonymous mode lets you learn,
          simulate, and scam-check without an account at all. You can request deletion of your account data at any time
          via <Link href="/contact" className="font-semibold text-primary hover:underline">contact</Link>.
        </p>
      </section>

      <section className="mt-7">
        <h2 className="text-heading font-bold text-textPrimary">Analytics</h2>
        <p className="mt-2 text-body leading-relaxed text-textSecondary">
          We measure product usage in aggregate to improve the route (e.g. how many people run a simulation). We do not
          sell personal data, and analytics never includes your journal contents, amounts, or shared scopes.
        </p>
      </section>

      <p className="mt-9 rounded-card border border-border bg-surfaceSubtle p-4 text-small text-textSecondary">
        Related: <Link href="/terms" className="font-semibold text-primary hover:underline">Terms</Link> ·{" "}
        <Link href="/disclaimers" className="font-semibold text-primary hover:underline">Disclaimers</Link>
      </p>
      <p className="mt-4 text-caption text-textTertiary">Last updated: 5 July 2026</p>
    </div>
  );
}
