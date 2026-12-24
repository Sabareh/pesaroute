import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "../lib/seo";

export const metadata: Metadata = {
  title: "Contact PesaRoute",
  description: "Reach the PesaRoute team: support, data corrections, professional verification, and partner enquiries.",
  alternates: { canonical: "/contact" }
};

const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact PesaRoute",
  url: "https://pesaroute.co.ke/contact"
};

const CHANNELS: Array<{ title: string; body: string; action: { label: string; href: string } }> = [
  {
    title: "Product support & feedback",
    body: "Something broken, confusing, or missing? Beta feedback goes straight to the team via the in-app Help screen — or email us.",
    action: { label: "hello@pesaroute.co.ke", href: "mailto:hello@pesaroute.co.ke" }
  },
  {
    title: "Data corrections",
    body: "Spotted a rate, fee, or term that doesn't match its source? Corrections are prioritised above everything else.",
    action: { label: "hello@pesaroute.co.ke — subject “Correction”", href: "mailto:hello@pesaroute.co.ke?subject=Correction" }
  },
  {
    title: "Professionals",
    body: "Licensed advisers, tax professionals, SACCO/chama specialists, and land lawyers who want to meet prepared clients.",
    action: { label: "Professional portal", href: "/professional" }
  },
  {
    title: "Property partners & advertisers",
    body: "Verified land sellers, developers, and agents interested in labelled, county-targeted placement.",
    action: { label: "Partner enquiry", href: "/advertise" }
  }
];

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <JsonLd data={contactJsonLd} />
      <p className="text-caption font-semibold uppercase tracking-[0.08em] text-primary">Company</p>
      <h1 className="mt-2 text-title font-bold text-textPrimary">Contact</h1>
      <p className="mt-3 text-body text-textSecondary">
        Real channels, read by the team. We never initiate contact asking for money, PINs, or credentials — if someone
        claiming to be PesaRoute does, it isn&rsquo;t us.
      </p>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {CHANNELS.map((c) => (
          <div key={c.title} className="flex flex-col rounded-card border border-border bg-surface p-5 shadow-card">
            <h2 className="text-small font-bold text-textPrimary">{c.title}</h2>
            <p className="mt-1.5 flex-1 text-small leading-relaxed text-textSecondary">{c.body}</p>
            <Link href={c.action.href} className="mt-3 text-small font-bold text-primary hover:underline">
              {c.action.label} →
            </Link>
          </div>
        ))}
      </div>

      <p className="mt-9 rounded-card border border-border bg-surfaceSubtle p-4 text-small text-textSecondary">
        Company info: <Link href="/about" className="font-semibold text-primary hover:underline">About</Link> ·{" "}
        <Link href="/privacy" className="font-semibold text-primary hover:underline">Privacy</Link> ·{" "}
        <Link href="/terms" className="font-semibold text-primary hover:underline">Terms</Link>
      </p>
    </div>
  );
}
