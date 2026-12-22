import type { Metadata } from "next";

import { AppShell, AppleLikeNav, PageBanner, PageShell, PremiumCard, PrimaryButton, SecondaryButton } from "../../components/maliprime";
import { siteImages } from "../../lib/siteAssets";

export const metadata: Metadata = {
  title: "Before paying a land deposit in Kenya | PesaRoute",
  description:
    "A plain-language guide to what to verify before paying a land deposit in Kenya - title, official search, survey, agreement, and who to involve."
};

const STEPS = [
  {
    title: "See the title before anything else",
    body: "Ask for the title deed (or lease/certificate) and confirm the parcel number matches the plot you are buying. A title you have not seen is a red flag."
  },
  {
    title: "Do an official search",
    body: "An official land search confirms the registered owner and any encumbrances (charges, cautions, caveats). Run it through Ardhisasa / the Ministry of Lands, ideally via an advocate."
  },
  {
    title: "Confirm the search matches the seller",
    body: "The registered owner on the search must be the exact person or company you are paying. Mismatches are a common fraud pattern."
  },
  {
    title: "Use a qualified advocate",
    body: "Ask a qualified advocate to review the title, the search and your sale agreement before you pay."
  },
  {
    title: "Get a surveyor to confirm boundaries",
    body: "A licensed surveyor confirms the beacons and that the plot on the ground matches the map. Visit the site and confirm access roads."
  },
  {
    title: "Protect the deposit",
    body: "Understand whether your deposit is refundable, tie payments to verified milestones, and never let pressure to “pay today” rush you. PesaRoute never holds your money."
  }
];

export default function BeforeYouPayPage() {
  return (
    <AppShell>
      <AppleLikeNav />
      <PageShell>
        <div className="flex flex-col gap-6">
          <PageBanner accent="amber" art="shield"
            title="Before paying a land deposit in Kenya"
            description="Prepare your questions about ownership, boundaries, the agreement and your deposit before you pay. Use this guide alongside independent professional checks. It is educational information, not legal advice."
            visual={siteImages.land}
          >
            <div className="flex flex-wrap gap-3">
              <PrimaryButton href="/land/checklist">Open the full checklist</PrimaryButton>
              <SecondaryButton href="/land/compare">Compare land vs alternatives</SecondaryButton>
            </div>
          </PageBanner>

          <ol className="flex flex-col gap-3">
            {STEPS.map((step, index) => (
              <li key={step.title}><PremiumCard>
                <div className="flex items-start gap-3">
                  <span className="w-6 shrink-0 pt-0.5 text-right text-sm font-semibold tabular-nums text-textTertiary">{index + 1}.</span>
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold leading-6 text-textPrimary">{step.title}</h2>
                    <p className="mt-3 max-w-[70ch] text-sm leading-6 text-textSecondary">{step.body}</p>
                  </div>
                </div>
              </PremiumCard></li>
            ))}
          </ol>

          <PremiumCard>
            <h2 className="text-base font-semibold text-textPrimary">Who confirms ownership?</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-textSecondary">
              <li>PesaRoute does not verify land ownership or replace the official land registry.</li>
              <li>PesaRoute does not provide legal advice or guarantee a land deal is safe.</li>
              <li>Official verification happens through Ardhisasa / the Ministry of Lands and a qualified advocate.</li>
            </ul>
          </PremiumCard>
        </div>
      </PageShell>
    </AppShell>
  );
}
