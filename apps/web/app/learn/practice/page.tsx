"use client";

import { Award, BookOpen, ChevronDown, Dumbbell, Search, ShieldCheck, Target, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type ComponentType } from "react";
import { useAuth } from "../../lib/auth";
import { learningApi, type PracticeSetListItem } from "../../lib/learning";

type PracticeIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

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
  const [activeTopic, setActiveTopic] = useState("All");
  const [kind, setKind] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!ready) return;
    let active = true;
    learningApi
      .practiceList(token)
      .then((data) => active && setSets(data))
      .catch(() => active && setSets([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, token]);

  const kindOptions = useMemo(() => {
    const unique = Array.from(new Set(sets.map((set) => set.kind)));
    return unique.map((value) => ({ label: KIND_LABELS[value] || formatLabel(value), value }));
  }, [sets]);

  const visibleSets = useMemo(() => {
    const term = query.trim().toLowerCase();
    return sets.filter((set) => {
      const topic = practiceTopic(set);
      const searchText = `${set.title} ${set.description} ${topic} ${KIND_LABELS[set.kind] || set.kind}`.toLowerCase();
      const matchesTopic = activeTopic === "All" || topic === activeTopic;
      const matchesKind = kind === "all" || set.kind === kind;
      const matchesQuery = !term || searchText.includes(term);
      return matchesTopic && matchesKind && matchesQuery;
    });
  }, [sets, activeTopic, kind, query]);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PracticeBanner />

      <div className="flex flex-wrap gap-2">
        {TOPIC_FILTERS.map((topic) => (
          <button
            key={topic}
            type="button"
            onClick={() => setActiveTopic(topic)}
            className={`min-h-9 rounded-[4px] px-3 text-sm font-semibold transition ${
              activeTopic === topic ? "bg-surfaceInk text-white" : "bg-surfaceSubtle text-textPrimary hover:bg-surfaceMuted"
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-textPrimary">
          {loading ? "Loading practice sessions" : `${visibleSets.length} practice session${visibleSets.length === 1 ? "" : "s"}`}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="flex min-h-10 w-full items-center gap-2 rounded-[4px] border border-border bg-surface px-3 sm:w-56">
            <Search className="h-4 w-4 flex-none text-textTertiary" aria-hidden />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search practice..."
              className="min-w-0 flex-1 bg-transparent text-sm text-textPrimary placeholder:text-textTertiary focus:outline-none"
            />
          </label>
          <label className="relative min-h-10 w-full sm:w-44">
            <span className="sr-only">Practice type</span>
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value)}
              className="h-10 w-full appearance-none rounded-[4px] border border-border bg-surface px-3 pr-9 text-sm text-textPrimary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">Topic</option>
              {kindOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-textTertiary" aria-hidden />
          </label>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="h-44 animate-pulse rounded-[4px] border border-border bg-surface" />
          ))}
        </div>
      ) : visibleSets.length === 0 ? (
        <div className="rounded-[4px] border border-border bg-surface p-8 text-center shadow-card">
          <p className="text-sm font-semibold text-textPrimary">No practice sessions match.</p>
          <p className="mt-1 text-sm text-textSecondary">Try a broader topic or clear the search field.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleSets.map((set) => (
            <PracticeCard key={set.id} set={set} />
          ))}
        </div>
      )}
    </div>
  );
}

function PracticeBanner() {
  return (
    <section className="relative overflow-hidden rounded-[4px] bg-surfaceInk px-5 py-8 text-white shadow-soft sm:px-6">
      <div className="grid items-center gap-6 xl:grid-cols-[1fr_184px]">
        <div className="relative">
          <h1 className="text-2xl font-semibold leading-tight">Practice</h1>
          <span className="inline-flex min-h-6 items-center rounded-[4px] bg-gold px-2 text-[11px] font-semibold text-surfaceInk">
            Reinforce what you are learning
          </span>
          <p className="mt-2 max-w-xl text-sm font-semibold leading-6 text-bannerMuted">
            Keep your judgement sharp with quick Kenyan money-decision challenges. Earn XP for every completed practice round.
          </p>
        </div>
        <PracticeOrbitArt />
      </div>
    </section>
  );
}

function PracticeOrbitArt() {
  return (
    <div className="pointer-events-none relative hidden h-40 w-44 justify-self-end xl:block" aria-hidden>
      <div className="absolute left-5 top-6 h-28 w-28 rounded-full border-2 border-dashed border-white/25">
        <OrbitNode icon={Target} className="left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" tone="muted" />
        <OrbitNode icon={ShieldCheck} className="right-0 top-1/2 translate-x-1/2 -translate-y-1/2" tone="muted" />
        <OrbitNode icon={Dumbbell} className="bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2" tone="gold" />
        <OrbitNode icon={Zap} className="left-0 top-1/2 -translate-x-1/2 -translate-y-1/2" tone="muted" />
      </div>
      <div className="absolute left-5 top-6 flex h-28 w-28 items-center justify-center">
        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold">Practice</span>
      </div>
    </div>
  );
}

function OrbitNode({ className, icon: Icon, tone }: { className: string; icon: PracticeIcon; tone: "accent" | "gold" | "muted" }) {
  const toneClass =
    tone === "accent"
      ? "bg-accent text-surfaceInk shadow-soft"
      : tone === "gold"
        ? "bg-gold text-surfaceInk shadow-soft"
        : "bg-white/15 text-white/80";
  return (
    <span className={`absolute flex h-9 w-9 items-center justify-center rounded-full ${toneClass} ${className}`}>
      <Icon className="h-[18px] w-[18px]" aria-hidden />
    </span>
  );
}

function PracticeCard({ set }: { set: PracticeSetListItem }) {
  const topic = practiceTopic(set);
  const Icon = practiceIcon(set);
  return (
    <Link
      href={`/learn/practice/${set.id}`}
      className="group flex min-h-[172px] flex-col rounded-[4px] border border-border bg-surface shadow-card transition hover:-translate-y-0.5 hover:border-borderStrong"
    >
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-textTertiary">Practice</p>
          {set.is_premium ? <span className="rounded-[4px] bg-gold px-2 py-0.5 text-[11px] font-semibold text-surfaceInk">Premium</span> : null}
        </div>
        <h2 className="mt-2 text-base font-semibold leading-snug text-textPrimary">{set.title}</h2>
        <div className="mt-5">
          <span className="inline-flex min-h-6 items-center rounded-[4px] bg-accent px-2 text-xs font-semibold text-surfaceInk">
            {set.locked ? "Premium practice" : "Ready for practice"}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-surfaceInk text-white">
            <Icon className="h-3.5 w-3.5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm text-textSecondary">{topic}</p>
            <p className="text-[11px] text-textTertiary">
              {set.question_count} question{set.question_count === 1 ? "" : "s"} - {set.xp_reward} XP
            </p>
          </div>
        </div>
        <span className="inline-flex min-h-9 items-center justify-center rounded-[4px] border border-borderStrong px-4 text-sm font-semibold text-textPrimary transition group-hover:border-primary group-hover:text-primary">
          Start
        </span>
      </div>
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

function practiceIcon(set: PracticeSetListItem): PracticeIcon {
  const value = `${set.title} ${set.kind}`.toLowerCase();
  if (value.includes("scam") || value.includes("red")) return ShieldCheck;
  if (value.includes("simulator")) return Target;
  if (value.includes("flashcard")) return BookOpen;
  if (value.includes("weak")) return Zap;
  if (value.includes("review")) return Award;
  return Dumbbell;
}

function formatLabel(value: string): string {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
