"use client";

import { BookOpen, Clock3, LockKeyhole, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PageBanner, PremiumCard } from "../../components/maliprime";
import { useAuth } from "../../lib/auth";
import {
  TRACK_CATEGORY_ORDER,
  TRACK_FILTER_CHIPS,
  learningApi,
  matchesFilter,
  trackCategory,
  type ProgressSummary,
  type TrackListItem
} from "../../lib/learning";

export default function TracksPage() {
  const { token, ready } = useAuth();
  const [tracks, setTracks] = useState<TrackListItem[]>([]);
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!ready) return;
    let active = true;
    setLoading(true);
    learningApi
      .tracks(token)
      .then((data) => active && setTracks(data))
      .catch(() => active && setTracks([]))
      .finally(() => active && setLoading(false));

    if (token) {
      learningApi
        .progress(token)
        .then((data) => active && setProgress(data))
        .catch(() => active && setProgress(null));
    } else {
      setProgress(null);
    }

    return () => {
      active = false;
    };
  }, [ready, token]);

  const levelOptions = useMemo(() => {
    const levels = Array.from(new Set(tracks.map((track) => track.level).filter(Boolean)));
    return levels.sort((a, b) => levelRank(a) - levelRank(b) || a.localeCompare(b));
  }, [tracks]);
  const completedByTrack = useMemo(() => {
    const map = new Map<string, number>();
    for (const lesson of progress?.completed_lessons || []) {
      map.set(lesson.track_slug, (map.get(lesson.track_slug) || 0) + 1);
    }
    return map;
  }, [progress]);
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return tracks.filter((track) => {
      const text = `${track.title} ${track.description} ${track.target_user_type} ${track.level}`.toLowerCase();
      return (
        matchesFilter(track, filter) &&
        (levelFilter === "all" || track.level === levelFilter) &&
        (!search || text.includes(search))
      );
    });
  }, [tracks, filter, levelFilter, query]);
  const grouped = useMemo(() => {
    const map = new Map<string, TrackListItem[]>();
    for (const track of filtered) {
      const category = trackCategory(track);
      map.set(category, [...(map.get(category) || []), track]);
    }
    return map;
  }, [filtered]);

  return (
    <div className="space-y-6">
      <PageBanner
        accent="blue"
        badge="Guided paths"
        art="layers"
        eyebrow="Investment literacy tracks"
        title="Tracks"
        description="Guided paths for Kenyan investment decisions. Each track connects lessons to practice, simulations, journaling, and review."
      />

      <div className="flex flex-wrap gap-2">
        {TRACK_FILTER_CHIPS.map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => setFilter(chip.key)}
            className={`rounded-[4px] border px-3 py-2 text-xs font-semibold transition ${
              filter === chip.key
                ? "border-surfaceInk bg-surfaceInk text-white"
                : "border-border bg-surfaceSubtle text-textPrimary hover:border-borderStrong"
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-medium text-textSecondary">
          {filtered.length} track{filtered.length === 1 ? "" : "s"}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative block sm:w-64">
            <span className="sr-only">Search tracks</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-textTertiary" aria-hidden />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search tracks..."
              className="h-10 w-full rounded-[4px] border border-border bg-surface px-9 text-sm text-textPrimary placeholder:text-textTertiary transition focus:border-borderStrong focus:outline-none"
            />
          </label>
          <label className="block sm:w-44">
            <span className="sr-only">Level</span>
            <select
              value={levelFilter}
              onChange={(event) => setLevelFilter(event.target.value)}
              className="h-10 w-full rounded-[4px] border border-border bg-surface px-3 text-sm text-textPrimary transition focus:border-borderStrong focus:outline-none"
            >
              <option value="all">All levels</option>
              {levelOptions.map((level) => (
                <option key={level} value={level}>
                  {formatLabel(level)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-textSecondary">Loading tracks...</p>
      ) : filtered.length === 0 ? (
        <PremiumCard className="text-center">
          <p className="text-sm text-textSecondary">No tracks match this filter yet.</p>
        </PremiumCard>
      ) : (
        TRACK_CATEGORY_ORDER.filter((category) => grouped.has(category)).map((category) => (
          <section key={category}>
            <h2 className="text-sm font-semibold uppercase text-textTertiary">{category}</h2>
            <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {(grouped.get(category) || []).map((track) => (
                <TrackCard key={track.id} track={track} completedLessons={completedByTrack.get(track.slug) || 0} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

function TrackCard({ track, completedLessons }: { track: TrackListItem; completedLessons: number }) {
  const progressPct = track.lesson_count > 0 ? Math.min(100, Math.round((completedLessons / track.lesson_count) * 100)) : 0;
  const targetLabel = formatLabel(track.target_user_type);
  const actionLabel = progressPct > 0 ? "Continue" : "Start";

  return (
    <Link
      href={`/learn/tracks/${track.slug}`}
      className="group flex min-h-[296px] flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-card transition hover:-translate-y-0.5 hover:border-borderStrong"
    >
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] font-semibold uppercase text-textTertiary">Track</p>
        <h3 className="mt-2 text-base font-semibold leading-6 text-textPrimary">{track.title}</h3>
        <div className="mt-2 flex items-center gap-2 text-xs font-medium text-textPrimary">
          <LevelMeter level={track.level} />
          <span>{formatLabel(track.level)}</span>
        </div>
        <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-textSecondary">{track.description}</p>

        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-textTertiary">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            {track.course_count} course{track.course_count === 1 ? "" : "s"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5" aria-hidden />
            About {track.estimated_minutes} min
          </span>
        </div>

        <div className="mt-5 flex items-center gap-2.5">
          <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-greenSoft text-xs font-semibold text-primary">
            PR
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-textPrimary">PesaRoute Learning</p>
            <p className="truncate text-[11px] text-textTertiary">{targetLabel}</p>
          </div>
        </div>

        {track.is_premium ? (
          <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-[4px] border border-border bg-surfaceSubtle px-2 py-1 text-[11px] font-semibold uppercase text-textSecondary">
            <LockKeyhole className="h-3 w-3" aria-hidden />
            Premium route
          </span>
        ) : null}
      </div>

      <div className="border-t border-border bg-surfaceSubtle px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-border" aria-hidden>
                <div className="h-full rounded-full bg-accent" style={{ width: `${progressPct}%` }} />
              </div>
              <span className="w-9 text-xs font-medium text-textSecondary">{progressPct}%</span>
            </div>
            <p className="mt-1 text-[11px] text-textTertiary">
              {completedLessons}/{track.lesson_count} lessons
            </p>
          </div>
          <span className="inline-flex h-8 flex-none items-center justify-center rounded-[4px] bg-primary px-4 text-xs font-semibold text-white transition group-hover:bg-primaryDark">
            {actionLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}

function LevelMeter({ level }: { level: string }) {
  const activeBars = levelRank(level);
  return (
    <span className="flex h-4 items-end gap-0.5" aria-hidden>
      {[1, 2, 3].map((bar) => (
        <span
          key={bar}
          className={`w-1 rounded-sm ${bar <= activeBars ? "bg-accent" : "bg-surfaceMuted"}`}
          style={{ height: `${bar * 4 + 2}px` }}
        />
      ))}
    </span>
  );
}

function levelRank(level: string): number {
  const value = level.toLowerCase();
  if (value.includes("advanced")) return 3;
  if (value.includes("intermediate")) return 2;
  return 1;
}

function formatLabel(value: string): string {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
