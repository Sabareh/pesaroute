import type { Metadata } from "next";
import { Suspense } from "react";

import { AppShell, AppleLikeNav, PageBanner, PageShell } from "../../components/maliprime";
import { siteImages } from "../../lib/siteAssets";
import { LandCompare } from "./LandCompare";

export const metadata: Metadata = {
  title: "Land vs alternatives | PesaRoute",
  description: "Educational comparison of land against money market funds, Treasury bills, SACCOs, REITs and more."
};

export default function LandComparePage() {
  return (
    <AppShell>
      <AppleLikeNav />
      <PageShell>
        <div className="flex flex-col gap-6">
          <PageBanner accent="amber" art="compare"
            title="Land vs other investment options"
            description="Compare what your starting amount could become under example growth rates. Change the price, years and transaction costs to test a scenario, not to predict a return or choose a product."
            visual={siteImages.landLandscape}
          />
          <Suspense fallback={<p role="status">Loading comparison...</p>}><LandCompare /></Suspense>
        </div>
      </PageShell>
    </AppShell>
  );
}
