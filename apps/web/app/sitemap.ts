import type { MetadataRoute } from "next";

import { getMarketplaceProducts } from "./lib/api";
import { SITE_URL } from "./lib/seo";

// Public, indexable routes. Portals (/professional, /provider) and payment
// surfaces are deliberately excluded (see robots.ts).
const STATIC_ROUTES: Array<{ path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/start", priority: 0.9, changeFrequency: "monthly" },
  { path: "/mmf", priority: 0.9, changeFrequency: "weekly" },
  { path: "/land", priority: 0.9, changeFrequency: "monthly" },
  { path: "/pricing", priority: 0.8, changeFrequency: "monthly" },
  { path: "/advertise", priority: 0.6, changeFrequency: "monthly" },
  { path: "/marketplace", priority: 0.8, changeFrequency: "weekly" },
  { path: "/marketplace/products", priority: 0.9, changeFrequency: "daily" },
  { path: "/marketplace/compare", priority: 0.7, changeFrequency: "weekly" },
  { path: "/marketplace/finder", priority: 0.7, changeFrequency: "monthly" },
  { path: "/simulate", priority: 0.8, changeFrequency: "weekly" },
  { path: "/simulate/virtual-portfolio", priority: 0.6, changeFrequency: "monthly" },
  { path: "/learn", priority: 0.8, changeFrequency: "weekly" },
  { path: "/learn/explore", priority: 0.7, changeFrequency: "weekly" },
  { path: "/learn/tracks", priority: 0.7, changeFrequency: "weekly" },
  { path: "/learn/practice", priority: 0.6, changeFrequency: "weekly" },
  { path: "/learn/assessments", priority: 0.6, changeFrequency: "monthly" },
  { path: "/learn/resources", priority: 0.5, changeFrequency: "monthly" },
  { path: "/learning", priority: 0.6, changeFrequency: "monthly" },
  { path: "/land-decision-safety", priority: 0.8, changeFrequency: "monthly" },
  { path: "/land/explore", priority: 0.8, changeFrequency: "weekly" },
  { path: "/land/checklist", priority: 0.7, changeFrequency: "monthly" },
  { path: "/land/compare", priority: 0.7, changeFrequency: "monthly" },
  { path: "/land/before-you-pay", priority: 0.7, changeFrequency: "monthly" },
  { path: "/product-passports", priority: 0.7, changeFrequency: "weekly" },
  { path: "/methodology", priority: 0.6, changeFrequency: "monthly" },
  { path: "/sources", priority: 0.6, changeFrequency: "monthly" },
  { path: "/data-freshness", priority: 0.6, changeFrequency: "weekly" },
  { path: "/privacy", priority: 0.5, changeFrequency: "yearly" },
  { path: "/disclaimers", priority: 0.5, changeFrequency: "yearly" },
  { path: "/about", priority: 0.5, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.4, changeFrequency: "yearly" }
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority
  }));

  // Dynamic product detail pages. getMarketplaceProducts already soft-fails to
  // an empty list; the extra try/catch keeps the sitemap alive if the API is
  // unreachable at build/request time.
  try {
    const { results } = await getMarketplaceProducts({});
    for (const product of results as Array<{ slug?: string }>) {
      if (product?.slug) {
        entries.push({
          url: `${SITE_URL}/marketplace/products/${product.slug}`,
          lastModified: now,
          changeFrequency: "daily",
          priority: 0.7
        });
      }
    }
  } catch {
    // API offline — ship the static set.
  }

  return entries;
}
