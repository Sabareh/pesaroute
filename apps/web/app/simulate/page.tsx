import type { Metadata } from "next";
import { AppShell, AppleLikeNav, PageBanner, PageShell, PremiumCard, SecondaryButton } from "../components/maliprime";
import { fetchProducts } from "../lib/api";
import { CalculatorHub } from "./CalculatorHub";
import { SimulateBrowser } from "./SimulateBrowser";
import { SimulateIntro } from "./SimulateIntro";

export const metadata: Metadata = {
  title: "Simulators & calculators | PesaRoute",
  description:
    "Run Kenya-first calculators, compare products, and simulate investment routes before committing money.",
  alternates: { canonical: "/simulate" }
};

export const revalidate = 300;

export default async function SimulatePage() {
  const { products, ok } = await fetchProducts({});

  return (
    <AppShell>
      <AppleLikeNav />
      <PageShell>
        <PageBanner accent="violet" badge="Educational" art="bars"
          eyebrow="Educational simulation"
          title="Simulators & calculators"
          description="Run simple planning calculators, compare 2-4 products side by side, and simulate with reviewable product data. PesaRoute does not recommend providers, call any product best, guarantee returns, execute investments, or collect money."
        />

        <SimulateIntro />
        <CalculatorHub />

        {!ok ? (
          <div className="mt-6">
            <PremiumCard className="border-amber/30 bg-surfaceSubtle">
              <h3 className="text-base font-semibold text-textPrimary">Live product data is unavailable right now</h3>
              <p className="mt-2 text-sm leading-6 text-textSecondary">
                You can still browse educational product passports, or try again shortly. We never show fake or
                placeholder rates in place of missing data.
              </p>
              <div className="mt-4">
                <SecondaryButton href="/product-passports">Browse product passports</SecondaryButton>
              </div>
            </PremiumCard>
          </div>
        ) : (
          <div className="mt-8" id="product-browser">
            <SimulateBrowser products={products} />
          </div>
        )}

      </PageShell>
    </AppShell>
  );
}
