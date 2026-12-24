import { ArrowRight, Bookmark, ClipboardCheck, GraduationCap, ShieldCheck, UserRoundCheck } from "lucide-react";
import Link from "next/link";

const AREAS = [
  { title: "Comparison Brief", body: "Review the products, missing facts, and questions connected to your decision.", href: "/marketplace/brief", icon: ClipboardCheck },
  { title: "Shortlist", body: "Return to saved products and check whether their facts have changed.", href: "/marketplace/watchlist", icon: Bookmark },
  { title: "Learning progress", body: "See completed lessons and topics worth reviewing.", href: "/learn/my-activity", icon: GraduationCap },
  { title: "Professional review", body: "Prepare questions and choose what context you would share.", href: "/professional", icon: UserRoundCheck },
  { title: "Privacy and boundaries", body: "See what PesaRoute stores and what it will never request.", href: "/privacy", icon: ShieldCheck }
];

export default function YourWorkspacePage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="max-w-3xl border-b border-border pb-7">
        <h1 className="text-3xl font-semibold text-textPrimary sm:text-4xl">Your work stays connected to your decision.</h1>
        <p className="mt-4 text-base leading-7 text-textSecondary">
          Return to what you learned, shortlisted, tested, and still need to verify. Your private notes and planning data remain under your control.
        </p>
      </header>
      <div className="mt-4 divide-y divide-border border-b border-border">
        {AREAS.map((area) => {
          const Icon = area.icon;
          return (
            <Link key={area.title} href={area.href} className="group relative grid grid-cols-[48px_minmax(0,1fr)] gap-4 py-6 pr-8 sm:grid-cols-[48px_minmax(0,1fr)_24px] sm:items-center sm:pr-0">
              <div className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surfaceSubtle text-primary" aria-hidden><Icon className="h-5 w-5" /></div>
              <div>
                <h2 className="text-lg font-semibold text-textPrimary">{area.title}</h2>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-textSecondary">{area.body}</p>
              </div>
              <ArrowRight className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-textTertiary transition group-hover:translate-x-1 group-hover:text-primary sm:static sm:translate-y-0" aria-hidden />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
