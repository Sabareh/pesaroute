import type { MetadataRoute } from "next";

import { SITE_URL } from "./lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Portals and payment surfaces are private/auth-gated — keep them out
        // of the index.
        disallow: ["/professional", "/provider", "/payments"]
      }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}
