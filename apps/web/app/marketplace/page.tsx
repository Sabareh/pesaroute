import type { Metadata } from "next";

import { AppShell, AppleLikeNav, PageShell } from "../components/maliprime";
import { getMarketplaceProducts } from "../lib/api";
import { MarketsWorkspace } from "./MarketsWorkspace";

export const metadata: Metadata = {
  title: "Research Kenyan investment products | PesaRoute Markets",
  description: "Find, explore, compare, watch, and verify Kenyan investment products with their evidence, access terms, and missing facts visible.",
  alternates: { canonical: "/marketplace" }
};

export default async function MarketplacePage() {
  const initialData = await getMarketplaceProducts({ page_size: "15", sort: "freshness" });

  return (
    <AppShell>
      <AppleLikeNav />
      <PageShell className="max-w-[1280px] py-6 sm:py-8">
        <MarketsWorkspace initialData={initialData} />
      </PageShell>
    </AppShell>
  );
}
