import type { Metadata } from "next";
import { AppShell, AppleLikeNav, PageShell } from "../components/maliprime";
import { fetchProducts } from "../lib/api";
import { SimulatorWorkspace } from "./SimulatorWorkspace";

export const metadata: Metadata = {
  title: "Simulators & calculators",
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
      <PageShell className="max-w-[1280px] py-6 sm:py-8">
        <SimulatorWorkspace products={products} dataAvailable={ok} />
      </PageShell>
    </AppShell>
  );
}
