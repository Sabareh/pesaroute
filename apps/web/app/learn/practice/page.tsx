"use client";

import { ArrowRight, LockKeyhole, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../lib/auth";
import { learningApi, type PracticeSetListItem } from "../../lib/learning";
import { LearningListSkeleton, LearningLoadError } from "../ui";

const KIND_LABELS: Record<string, string> = {
  review_recent: "Review",
  weak_area: "Weak area",
  scenario_practice: "Scenario",
  flashcards: "Flashcards",
  simulator_practice: "Simulator",
  scam_red_flag_practice: "Scam defense"
};

const TOPIC_FILTERS = ["All", "MMF", "Treasury", "SACCO/chama", "Scam defense", "Liquidity", "Land", "General"];

export default function PracticeIndexPage() {
  const { token, ready } = useAuth();
  const [sets, setSets] = useState<PracticeSetListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [activeTopic, setActiveTopic] = useState("All");
  const [kind, setKind] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!ready) return;
    let active = true;
    setLoading(true);
    setError(null);
    learningApi
      .practiceList(token)
      .then((data) => active && setSets(data))
      .catch(() => active && setError("Practice sessions are temporarily unavailable. Check your connection and try again."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, token, retryKey]);

  const kindOptions = useMemo(() => {
    const unique = Array.from(new Set(sets.map((set) => set.kind)));
    return unique.map((value) => ({ label: KIND_LABELS[value] || formatLabel(value), value }));
  }, [sets]);

  const visibleSets = useMemo(() => {
    const term = query.trim().toLowerCase();
    return sets.filter((set) => {
      const topic = practiceTopic(set);
      const searchText = `${set.title} ${set.description} ${topic} ${KIND_LABELS[set.kind] || set.kind}`.toLowerCase();
      return (
        (activeTopic === "All" || topic === activeTopic) &&
        (kind === "all" || set.kind === kind) &&
        (!term || searchText.includes(term))
      );
    });
  }, [sets, activeTopic, kind, query]);

  return (
    <div className="mx-auto max-w-5xl">
      <header className="max-w-3xl border-b border-border pb-7">
        <h1 className="text-3xl font-semibold leading-tight text-textPrimary sm:text-4xl">Practice what you have learned.</h1>
        <p className="mt-3 text-base leading-7 text-textSecondary">Use short Kenyan scenarios to test one decision skill at a time. XP rewards completion, never a financial result.</p>
      </header>

      <div className="grid gap-3 border-b border-border py-5 sm:grid-cols-[minmax(0,1fr)_170px_170px_auto] sm:items-center">
        <label className="flex min-h-11 items-center gap-2 rounded-[6px] border border-border bg-surface px-3 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <span className="sr-only">Search practice sessions</span>
          <Search className="h-4 w-4 flex-none text-textTertiary" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search practice"
            className="min-w-0 flex-1 bg-transparent text-base text-textPrimary placeholder:text-textTertiary focus:outline-none sm:text-sm"
          />
        </label>
        <label>
          <span className="sr-only">Practice topic</span>
          <select value={activeTopic} onChange={(event) => setActiveTopic(event.target.value)} className="h-11 w-full rounded-[6px] border border-border bg-surface px-3 text-base text-textPrimary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm">
            {TOPIC_FILTERS.map((topic) => <option key={topic} value={topic}>{topic === "All" ? "All topics" : topic}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Practice type</span>
          <select value={kind} onChange={(event) => setKind(event.target.value)} className="h-11 w-full rounded-[6px] border border-border bg-surface px-3 text-base text-textPrimary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm">
            <option value="all">All types</option>
            {kindOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <p className="text-sm tabular-nums text-textSecondary sm:text-right">{visibleSets.length} session{visibleSets.length === 1 ? "" : "s"}</p>
      </div>

      {error ? (
        <div className="mt-6"><LearningLoadError message={error} onRetry={() => setRetryKey((value) => value + 1)} /></div>
      ) : loading ? (
        <LearningListSkeleton label="Loading practice sessions" />
      ) : visibleSets.length === 0 ? (
        <div className="border-b border-border py-10">
          <p className="text-sm font-semibold text-textPrimary">{sets.length === 0 ? "No practice sessions are published yet." : "No practice sessions match your search."}</p>
          <p className="mt-1 text-sm text-textSecondary">{sets.length === 0 ? "Published practice rounds will appear here." : "Try another phrase or broaden the filters."}</p>
        </div>
      ) : (
        <div className="divide-y divide-border border-b border-border">
          {visibleSets.map((set) => <PracticeRow key={set.id} set={set} />)}
        </div>
      )}
    </div>
  );
}

function PracticeRow({ set }: { set: PracticeSetListItem }) {
  const topic = practiceTopic(set);
  const type = KIND_LABELS[set.kind] || formatLabel(set.kind);
  const classification = topic === type ? topic : `${topic} · ${type}`;
  return (
    <Link href={`/learn/practice/${set.id}`} className="pr-learn-deferred-row group grid min-h-28 gap-4 py-5 transition active:bg-surfaceSubtle/60 hover:bg-surfaceSubtle/60 sm:grid-cols-[minmax(0,1fr)_190px_24px] sm:items-center sm:px-3">
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-base font-semibold text-textPrimary">{set.title}</span>
          {set.is_premium ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-textSecondary"><LockKeyhole className="h-3.5 w-3.5" aria-hidden /> Premium</span>
          ) : null}
        </span>
        <span className="mt-1 block max-w-2xl text-sm leading-6 text-textSecondary">{set.description}</span>
      </span>
      <span className="text-xs leading-5 text-textTertiary">
        <span className="block text-textSecondary">{classification}</span>
        <span className="block">{set.question_count} question{set.question_count === 1 ? "" : "s"} · {set.xp_reward} XP</span>
      </span>
      <ArrowRight className="hidden h-4 w-4 text-textTertiary transition group-hover:translate-x-1 group-hover:text-primary sm:block" aria-hidden />
    </Link>
  );
}

function practiceTopic(set: PracticeSetListItem): string {
  const value = `${set.title} ${set.description} ${set.kind}`.toLowerCase();
  if (value.includes("scam") || value.includes("red flag")) return "Scam defense";
  if (value.includes("treasury") || value.includes("t-bill") || value.includes("bond")) return "Treasury";
  if (value.includes("sacco") || value.includes("chama")) return "SACCO/chama";
  if (value.includes("liquidity") || value.includes("withdraw")) return "Liquidity";
  if (value.includes("land")) return "Land";
  if (value.includes("mmf") || value.includes("money market")) return "MMF";
  return "General";
}

function formatLabel(value: string): string {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
