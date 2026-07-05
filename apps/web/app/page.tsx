import type { Metadata } from "next";

import { HomeLanding } from "./components/HomeLanding";

// Server wrapper: owns metadata + structured data; all interactivity lives in
// the HomeLanding client island. Content spec: docs/homepage-redesign-plan.md.
export const metadata: Metadata = {
  title: { absolute: "PesaRoute — Understand the route before you invest | Kenya" },
  description:
    "Learn, compare, simulate and journal Kenyan investments — MMFs, T-bills, SACCOs, land, stocks and more — then get verified guidance. Free, private, no PINs.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "PesaRoute — Before you invest, understand the route.",
    description:
      "The guided money-decision platform for Kenya: learn, compare, simulate, journal, and get verified professional guidance before money moves.",
    url: "/",
    images: ["/og/og-default.png"]
  }
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "PesaRoute",
  url: "https://pesaroute.co.ke",
  logo: "https://pesaroute.co.ke/brand/pesaroute-logo.png",
  description:
    "Kenya-first investment decision platform: learn, compare, simulate, journal, and request verified professional review before investing. Educational only — PesaRoute does not hold money or execute investments.",
  areaServed: "KE",
  slogan: "Before you invest, understand the route."
};

const webSiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "PesaRoute",
  url: "https://pesaroute.co.ke"
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }} />
      <HomeLanding />
    </>
  );
}
