import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppShell, AppleLikeNav, PageShell } from "../../../components/maliprime";
import { getMarketplaceProducts, type MarketplaceListResponse } from "../../../lib/api";
import { getMarketplaceCategory, MARKETPLACE_CATEGORIES } from "../../marketplaceConfig";
import { MarketsWorkspace } from "../../MarketsWorkspace";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return MARKETPLACE_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getMarketplaceCategory(slug);
  if (!category) return { title: "Market category not found | PesaRoute" };
  return {
    title: `${category.title} research | PesaRoute Markets`,
    description: category.description,
    alternates: { canonical: `/marketplace/categories/${category.slug}` }
  };
}

export default async function MarketplaceCategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const category = getMarketplaceCategory(slug);
  if (!category) notFound();

  let initialData: MarketplaceListResponse;
  if (category.evidenceOnly) {
    const facets = await getMarketplaceProducts({ page_size: "1", sort: "freshness" });
    initialData = { ...facets, count: 0, next: null, previous: null, results: [] };
  } else {
    initialData = await getMarketplaceProducts({
      page_size: "15",
      sort: "freshness",
      product_types: category.productTypes.join(",")
    });
  }

  return (
    <AppShell>
      <AppleLikeNav />
      <PageShell className="max-w-[1280px] py-6 sm:py-8">
        <MarketsWorkspace initialData={initialData} category={category} initialTab="explore" />
      </PageShell>
    </AppShell>
  );
}
