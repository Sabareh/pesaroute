import type { Metadata } from "next";

import { AppShell, AppleLikeNav, PageShell } from "../../components/maliprime";
import { getMarketplaceProducts } from "../../lib/api";
import { MarketsWorkspace } from "../MarketsWorkspace";

export const metadata: Metadata = {
  title: "Explore published products | PesaRoute Markets",
  description: "Browse the PesaRoute product catalog with evidence-aware filters and neutral comparisons.",
  alternates: { canonical: "/marketplace#explore" }
};

export default async function MarketplaceProductsPage() {
  const initialData = await getMarketplaceProducts({ page_size: "15", sort: "freshness" });

  return (
    <AppShell>
      <AppleLikeNav />
      <PageShell className="max-w-[1280px] py-6 sm:py-8">
        <MarketsWorkspace initialData={initialData} initialTab="explore" />
      </PageShell>
    </AppShell>
  );
}
