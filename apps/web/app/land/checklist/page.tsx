import type { Metadata } from "next";

import { AppShell, AppleLikeNav, PageBanner, PageShell, PremiumCard, SecondaryButton, TrustBadge } from "../../components/maliprime";
import { fetchLandDefaultChecklist } from "../../lib/api";
import { siteImages } from "../../lib/siteAssets";
import { RetryChecklist } from "./RetryChecklist";

export const metadata: Metadata = {
  title: "Land due-diligence checklist | PesaRoute",
  description: "The checklist to work through before paying for land in Kenya."
};

const IMPORTANCE_TONE: Record<string, "danger" | "amber" | "muted"> = {
  critical: "danger",
  high: "amber",
  medium: "muted",
  low: "muted"
};

export default async function LandChecklistPage() {
  const { items, disclaimer } = await fetchLandDefaultChecklist();

  return (
    <AppShell>
      <AppleLikeNav />
      <PageShell>
        <div className="flex flex-col gap-6">
          <PageBanner accent="amber" art="shield"
            title="The land checklist"
            description="Due diligence means checking the information behind a purchase before you commit. Use these questions to prepare for independent checks. This is a reference checklist: it does not record answers or confirm that a plot is safe."
            visual={siteImages.land}
          >
            <div className="flex flex-wrap gap-3">
              <SecondaryButton href="/land/compare">Compare land vs alternatives</SecondaryButton>
              <SecondaryButton href="/land">Back to Land overview</SecondaryButton>
            </div>
          </PageBanner>

          {items.length === 0 ? (
            <PremiumCard>
              <p role="status" className="text-sm text-textSecondary">We could not load the checklist. Try again, or read the deposit guide while it is unavailable.</p>
              <RetryChecklist />
              <SecondaryButton href="/land/before-you-pay">Read the deposit guide</SecondaryButton>
            </PremiumCard>
          ) : (
            <ol className="divide-y divide-border border-y border-border">
              {items.map((item, index) => (
                <li key={item.item_key} className="py-6">
                  <div className="flex items-start gap-3">
                    <span className="w-6 shrink-0 pt-0.5 text-right text-sm font-semibold tabular-nums text-textTertiary">{index + 1}.</span>
                    <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      <h2 className="text-base font-semibold leading-6 text-textPrimary">{item.title}</h2>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <TrustBadge tone={IMPORTANCE_TONE[item.importance] ?? "muted"}>{item.importance} priority</TrustBadge>
                        {item.professional_type_needed !== "none" ? (
                          <TrustBadge tone="muted">Review with: {item.professional_type_needed.replace(/_/g, " ")}</TrustBadge>
                        ) : null}
                      </div>
                      {item.description ? <p className="mt-3 max-w-[70ch] text-sm leading-6 text-textSecondary">{item.description}</p> : null}
                      {item.source_note ? (
                        <p className="mt-2 max-w-[75ch] text-xs leading-5 text-textSecondary">{item.source_note}</p>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {disclaimer ? (
            <PremiumCard>
              <p className="text-xs text-textSecondary">{disclaimer}</p>
            </PremiumCard>
          ) : null}
        </div>
      </PageShell>
    </AppShell>
  );
}
