import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, ClipboardCheck, MapPinned } from "lucide-react";

import { PageShell } from "../components/maliprime";
import TopicArt from "../components/TopicArt";
import EvidenceWalkthrough from "../components/EvidenceWalkthrough";
import ColorRibbon from "../components/ColorRibbon";

export const metadata: Metadata = {
  title: "Land | Explore, compare and investigate | PesaRoute",
  description: "Explore sourced land asking prices, compare cost scenarios and prepare your due-diligence questions before paying for land in Kenya.",
  alternates: { canonical: "/land" },
  openGraph: { title: "Land | PesaRoute", description: "Explore, compare and prepare your land due diligence.", url: "/land", images: ["/og/og-land.png"] }
};

const tasks = [
  { title: "You have a plot in mind", body: "Review questions about the title, seller, boundaries and agreement. Use them to prepare for independent checks; this public checklist does not save your answers.", action: "Open the checklist", href: "/land/checklist", Icon: ClipboardCheck },
  { title: "You are exploring locations", body: "Inspect developer asking prices with plot sizes, source links and observation dates. Coverage is limited; these are not completed-sale prices or county valuations.", action: "Explore asking prices", href: "/land/explore", Icon: MapPinned },
  { title: "You want to compare the numbers", body: "Enter a land price, the years you plan to hold it and your estimated transaction costs. Compare the results with other investment scenarios using example growth rates.", action: "Compare land scenarios", href: "/land/compare", Icon: Calculator }
];

export default function LandPage() {
  return (
    <PageShell>
      <header className="border-b border-border">
        <h1 className="pr-page-title">Land</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-textSecondary">Explore your options. Test the numbers. Prepare the questions that matter before you pay.</p>
        <ColorRibbon variant="accent" tone="warm" />
      </header>

      <figure className="mt-6">
        <TopicArt topic="land" className="aspect-[2/1] sm:aspect-[4/1]" sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) calc(100vw - 64px), (max-width: 1279px) calc(100vw - 96px), 1182px" priority />
        <figcaption className="mt-2 text-xs text-textSecondary">Oserengoni, Kenya. Landscape context, not a property listing or boundary record.</figcaption>
      </figure>
      <section aria-labelledby="land-start" className="grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
        <div className="min-w-0">
          <h2 id="land-start" className="text-xl font-semibold">Where are you in your decision?</h2>
          <div className="mt-5 divide-y divide-border border-y border-border">
            {tasks.map(({ title, body, action, href, Icon }, index) => (
              <article key={href} className="flex gap-4 py-6">
                <Icon className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-2 max-w-xl text-base leading-relaxed text-textSecondary">{body}</p>
                  <Link href={href} className={`mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold ${index === 0 ? "rounded-full bg-primary px-5 py-2 text-white hover:bg-primaryDark" : "text-primary hover:underline"}`}>
                    {action}<ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
        <aside aria-labelledby="land-before-paying" className="flex min-w-0 flex-col border-t border-border pt-6 lg:border-t-0 lg:pt-0">
          <TopicArt subject="ownership documents" className="mb-6 aspect-[2/1]" />
          <h2 id="land-before-paying" className="text-lg font-semibold">Before paying a deposit</h2>
          <p className="mt-2 text-base leading-relaxed text-textSecondary">Review the deposit guide and prepare your questions for an independent advocate or surveyor.</p>
          <Link href="/land/before-you-pay" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">Read the deposit guide<ArrowRight size={16} aria-hidden="true" /></Link>
          <div className="mt-6 border-t border-border pt-5 text-sm leading-relaxed text-textSecondary">
            <p className="font-semibold text-textPrimary">What these tools cannot confirm</p>
            <p className="mt-2">PesaRoute does not verify ownership, value a plot, guarantee a return or handle your money.</p>
            <p className="mt-2">You cannot create a saved land record or book a professional here. Arrange any professional review independently.</p>
          </div>
        </aside>
      </section>
      <section className="pr-diagonal-section pr-diagonal-cool">
        <h2 className="pr-section-title">Practise reading evidence.</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-textSecondary">This generic product-document example shows how to separate a source from a missing term. It is not a title document or a substitute for land due diligence.</p>
        <EvidenceWalkthrough />
      </section>
    </PageShell>
  );
}
