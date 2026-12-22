import type { Metadata } from "next";

import { AppShell, AppleLikeNav, PageShell } from "../../components/maliprime";
import { CompareBuilder } from "./CompareBuilder";

export const metadata: Metadata = {
  title: "Compare investment products | PesaRoute",
  description: "Compare two to four Kenyan investment products against your purpose, access needs, risk boundary, and source evidence."
};

type PageProps = { searchParams: Promise<{ slugs?: string; amount?: string }> };

export default async function ComparePage({ searchParams }: PageProps) {
  const { slugs, amount } = await searchParams;
  const initial = (slugs ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return (
    <AppShell>
      <AppleLikeNav />
      <PageShell>
        <CompareBuilder initialSlugs={initial} initialAmount={amount} />
      </PageShell>
    </AppShell>
  );
}
