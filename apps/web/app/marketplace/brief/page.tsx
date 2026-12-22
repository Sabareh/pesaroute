"use client";

import { ArrowRight, BookOpen, CalendarClock, CheckCircle2, Database, FileQuestion, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { EmptyState, LoadingState } from "../../components/maliprime";
import { useAuth } from "../../lib/auth";
import { getPersonalBrief } from "../../lib/api";
import { loadComparisonBrief, loadComparisonRules, type ComparisonBriefDraft, type ComparisonRule } from "../../lib/comparisonBrief";
import { NoAdviceNote } from "../_components";
import { WorkingDecision } from "./WorkingDecision";

type CloudBrief = {
  products_you_are_watching: Array<Record<string, unknown>>;
  data_that_changed: Array<Record<string, unknown>>;
  data_that_is_stale: Array<Record<string, unknown>>;
  lessons_to_continue: Array<Record<string, unknown>>;
  simulations_to_rerun: Array<Record<string, unknown>>;
  journal_decisions_to_review: Array<Record<string, unknown>>;
  professional_review_suggestions: string[];
};

export default function BriefPage() {
  const { token, ready, isAuthenticated } = useAuth();
  const [draft, setDraft] = useState<ComparisonBriefDraft | null>(null);
  const [rules, setRules] = useState<ComparisonRule[]>([]);
  const [cloudBrief, setCloudBrief] = useState<CloudBrief | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setDraft(loadComparisonBrief());
    setRules(loadComparisonRules());
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setCloudBrief((await getPersonalBrief(token)) as unknown as CloudBrief);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (ready) void load();
  }, [ready, load]);

  const compareHref = draft?.products.length
    ? `/marketplace/compare?slugs=${draft.products.map((product) => product.slug).join(",")}`
    : "/marketplace/compare";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-8 lg:px-0">
      <header className="grid gap-6 border-b border-border pb-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end">
        <div>
          <h1 className="text-3xl font-semibold text-textPrimary sm:text-4xl">Your Comparison Brief</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-textSecondary">
            Keep the requirements, evidence gaps, questions, and related learning behind your decision in one place.
          </p>
        </div>
        <div className="border border-border bg-surfaceSubtle p-4 text-sm leading-6 text-textSecondary">
          <LockKeyhole className="mb-2 h-5 w-5 text-primary" aria-hidden />
          Your saved comparison remains on this device. Account activity appears only when you sign in.
        </div>
      </header>

      <WorkingDecision />
      {!draft ? (
        <EmptyState title="No saved comparison snapshot" body="Your working session is separate from a saved snapshot. You can save a snapshot from the full comparison when you want to keep its evidence for later." />
      ) : (
        <section aria-labelledby="current-brief-title">
          <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-end">
            <div>
              <h2 id="current-brief-title" className="text-2xl font-semibold text-textPrimary">Saved comparison snapshot</h2>
              <p className="mt-1 text-sm text-textTertiary">Updated {new Date(draft.updatedAt).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })}</p>
            </div>
            <Link href={compareHref} className="inline-flex min-h-11 items-center gap-2 self-start rounded-md bg-primary px-4 text-sm font-semibold text-white hover:bg-primaryDark">
              Continue comparison <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          <dl className="grid gap-px border-x border-b border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            <BriefFact label="Purpose" value={draft.purpose} />
            <BriefFact label="Timeline" value={draft.timeline} />
            <BriefFact label="Access needed" value={draft.accessNeed} />
            <BriefFact label="Downside boundary" value={draft.downside} />
          </dl>

          <div className="grid gap-8 py-7 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div>
              <h3 className="text-lg font-semibold text-textPrimary">Products you are comparing</h3>
              <div className="mt-3 divide-y divide-border border-y border-border">
                {draft.products.map((product) => (
                  <Link key={product.slug} href={`/marketplace/products/${product.slug}`} className="flex min-h-14 items-center justify-between gap-3 py-3 hover:text-primary">
                    <span>
                      <span className="block text-sm font-semibold text-textPrimary">{product.name}</span>
                      <span className="mt-0.5 block text-xs text-textTertiary">{product.provider ?? "Provider not published"}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
                  </Link>
                ))}
              </div>
            </div>
            <aside className="border border-border bg-surfaceSubtle p-5">
              <h3 className="text-base font-semibold text-textPrimary">Evidence still to resolve</h3>
              <div className="mt-4 space-y-3">
                <EvidenceLine icon={FileQuestion} value={draft.missingEvidenceCount} label="missing facts" caution={draft.missingEvidenceCount > 0} />
                <EvidenceLine icon={CalendarClock} value={draft.staleCount} label="stale or unknown records" caution={draft.staleCount > 0} />
                <EvidenceLine icon={CheckCircle2} value={draft.questions.length} label="questions prepared" />
              </div>
            </aside>
          </div>

          <div className="border-y border-border py-6">
            <h3 className="text-lg font-semibold text-textPrimary">Questions to verify</h3>
            {draft.questions.length ? (
              <ul className="mt-3 divide-y divide-border">
                {draft.questions.map((question) => <li key={question} className="py-3 text-sm leading-6 text-textSecondary">{question}</li>)}
              </ul>
                ) : <p className="mt-2 text-sm text-textSecondary">Return to the comparison to generate questions from the published evidence for each product.</p>}
          </div>
        </section>
      )}

      {rules.length ? (
        <section aria-labelledby="rules-title" className="border-y border-border py-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 id="rules-title" className="text-2xl font-semibold text-textPrimary">Rules you saved while learning</h2>
              <p className="mt-2 text-sm text-textSecondary">Use these as prompts when you inspect product facts and prepare questions.</p>
            </div>
            <Link href="/learn" className="text-sm font-semibold text-primary underline underline-offset-4">Continue learning</Link>
          </div>
          <div className="mt-4 divide-y divide-border border-y border-border">
            {rules.map((rule) => (
              <article key={rule.lessonId} className="py-4">
                <h3 className="text-sm font-semibold text-textPrimary">{rule.lessonTitle}</h3>
                <p className="mt-1 max-w-3xl text-sm leading-6 text-textSecondary">{rule.rule}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="connected-title">
        <div className="border-b border-border pb-4">
          <h2 id="connected-title" className="text-2xl font-semibold text-textPrimary">Connected activity</h2>
          <p className="mt-2 text-sm leading-6 text-textSecondary">Learning, saved products, simulations, and private notes can strengthen the brief without changing it into advice.</p>
        </div>
        {!ready || loading ? (
          <LoadingState label="Loading connected activity..." />
        ) : !isAuthenticated ? (
          <div className="border-b border-border py-6">
            <p className="text-sm leading-6 text-textSecondary">Sign in to connect your shortlist, learning progress, simulations, and private journal. Your locally saved comparison remains available without an account.</p>
          </div>
        ) : !cloudBrief ? (
          <p className="border-b border-border py-6 text-sm text-textSecondary">Connected activity is temporarily unavailable.</p>
        ) : (
          <div className="divide-y divide-border border-b border-border">
            <ConnectedSection icon={Database} title="Products and source changes" rows={[
              ...cloudBrief.products_you_are_watching.map((product) => String(product.name)),
              ...cloudBrief.data_that_changed.map((product) => `${String(product.name)} changed since your last check`),
              ...cloudBrief.data_that_is_stale.map((product) => `${String(product.name)} needs fresh evidence`)
            ]} empty="No saved product changes to review." />
            <ConnectedSection icon={BookOpen} title="Learning and simulations" rows={[
              ...cloudBrief.lessons_to_continue.map((lesson) => String(lesson.lesson)),
              ...cloudBrief.simulations_to_rerun.map((simulation) => String(simulation.name))
            ]} empty="No connected learning or simulations yet." />
            <ConnectedSection icon={LockKeyhole} title="Private decisions and review" rows={[
              ...cloudBrief.journal_decisions_to_review.map((entry) => String(entry.goal) || "Decision note"),
              ...cloudBrief.professional_review_suggestions
            ]} empty="No private decisions or review prompts yet." />
          </div>
        )}
      </section>

      <NoAdviceNote />
    </div>
  );
}

function BriefFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 bg-surface p-4">
      <dt className="text-xs font-semibold text-textTertiary">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-textPrimary">{value}</dd>
    </div>
  );
}

function EvidenceLine({ icon: Icon, value, label, caution = false }: { icon: typeof FileQuestion; value: number; label: string; caution?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className={`h-5 w-5 ${caution ? "text-amber" : "text-primary"}`} aria-hidden />
      <p className="text-sm text-textSecondary"><span className={`font-semibold tabular-nums ${caution ? "text-amber" : "text-textPrimary"}`}>{value}</span> {label}</p>
    </div>
  );
}

function ConnectedSection({ icon: Icon, title, rows, empty }: { icon: typeof Database; title: string; rows: string[]; empty: string }) {
  return (
    <article className="grid gap-3 py-5 sm:grid-cols-[40px_minmax(0,1fr)]">
      <div className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surfaceSubtle text-primary" aria-hidden><Icon className="h-4 w-4" /></div>
      <div>
        <h3 className="text-base font-semibold text-textPrimary">{title}</h3>
        {rows.length ? <ul className="mt-2 space-y-1 text-sm leading-6 text-textSecondary">{rows.slice(0, 6).map((row, index) => <li key={`${row}-${index}`}>{row}</li>)}</ul> : <p className="mt-1 text-sm text-textTertiary">{empty}</p>}
      </div>
    </article>
  );
}
