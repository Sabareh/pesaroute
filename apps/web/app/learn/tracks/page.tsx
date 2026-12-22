"use client";

import { ArrowRight, LockKeyhole, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../lib/auth";
import {
  TRACK_CATEGORY_ORDER,
  learningApi,
  trackCategory,
  type ProgressSummary,
  type TrackListItem
} from "../../lib/learning";
import { LearningListSkeleton, LearningLoadError } from "../ui";
import TopicArt from "../../components/TopicArt";

export default function TracksPage() {
  const { token, ready } = useAuth();
  const [tracks, setTracks] = useState<TrackListItem[]>([]);
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [topicFilter, setTopicFilter] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!ready) return;
    let active = true;
    setLoading(true);
    setError(null);
    learningApi
      .tracks(token)
      .then((data) => active && setTracks(data))
      .catch(() => active && setError("Tracks are temporarily unavailable. Check your connection and try again."))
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
  }, [ready, token, retryKey]);

  const completedByTrack = useMemo(() => {
    const map = new Map<string, number>();
    for (const lesson of progress?.completed_lessons || []) {
      map.set(lesson.track_slug, (map.get(lesson.track_slug) || 0) + 1);
    }
    return map;
  }, [progress]);

  const availableTopics = useMemo(() => {
    const topics = new Set(tracks.map((track) => trackCategory(track)));
    return TRACK_CATEGORY_ORDER.filter((topic) => topics.has(topic));
  }, [tracks]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return tracks.filter((track) => {
      const topic = trackCategory(track);
      const text = `${track.title} ${track.description} ${track.target_user_type} ${track.level}`.toLowerCase();
      return (topicFilter === "all" || topic === topicFilter) && (!search || text.includes(search));
    });
  }, [tracks, topicFilter, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, TrackListItem[]>();
    for (const track of filtered) {
      const category = trackCategory(track);
      map.set(category, [...(map.get(category) || []), track]);
    }
    return map;
  }, [filtered]);

  return (
    <div className="mx-auto max-w-5xl">
      <header className="max-w-3xl border-b border-border pb-7">
        <h1 className="pr-page-title">Choose a learning track.</h1>
        <p className="mt-3 text-base leading-7 text-textSecondary">Start with the decision you are facing. Each track keeps its courses, lessons, practice, and simulations in one ordered route.</p>
      </header>

      <div className="grid gap-3 border-b border-border py-5 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-center">
        <label className="flex min-h-11 items-center gap-2 rounded-[6px] border border-border bg-surface px-3 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <span className="sr-only">Search learning tracks</span>
          <Search className="h-4 w-4 flex-none text-textTertiary" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tracks"
            className="min-w-0 flex-1 bg-transparent text-base text-textPrimary placeholder:text-textTertiary focus:outline-none sm:text-sm"
          />
        </label>
        <label>
          <span className="sr-only">Track topic</span>
          <select
            value={topicFilter}
            onChange={(event) => setTopicFilter(event.target.value)}
            className="h-11 w-full rounded-[6px] border border-border bg-surface px-3 text-base text-textPrimary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm"
          >
            <option value="all">All topics</option>
            {availableTopics.map((topic) => (
              <option key={topic} value={topic}>{topic}</option>
            ))}
          </select>
        </label>
        <p className="text-sm tabular-nums text-textSecondary sm:text-right">{filtered.length} track{filtered.length === 1 ? "" : "s"}</p>
      </div>

      {error ? (
        <div className="mt-6"><LearningLoadError message={error} onRetry={() => setRetryKey((value) => value + 1)} /></div>
      ) : loading ? (
        <LearningListSkeleton label="Loading learning tracks" />
      ) : filtered.length === 0 ? (
        <div className="border-b border-border py-10">
          <p className="text-sm font-semibold text-textPrimary">{tracks.length === 0 ? "No tracks are published yet." : "No tracks match your search."}</p>
          <p className="mt-1 text-sm text-textSecondary">{tracks.length === 0 ? "Published learning routes will appear here." : "Try another phrase or choose all topics."}</p>
        </div>
      ) : (
        <div className="space-y-10 pt-8">
          {TRACK_CATEGORY_ORDER.filter((category) => grouped.has(category)).map((category) => (
            <section key={category} aria-labelledby={`track-group-${slugify(category)}`}>
              <h2 id={`track-group-${slugify(category)}`} className="text-lg font-semibold text-textPrimary">{category}</h2>
              <div className="mt-3 divide-y divide-border border-y border-border">
                {(grouped.get(category) || []).map((track) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    completedLessons={completedByTrack.get(track.slug) || 0}
                    progressKnown={progress !== null}
                    signedIn={Boolean(token)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function TrackRow({ track, completedLessons, progressKnown, signedIn }: { track: TrackListItem; completedLessons: number; progressKnown: boolean; signedIn: boolean }) {
  const progressPct = track.lesson_count > 0 ? Math.min(100, Math.round((completedLessons / track.lesson_count) * 100)) : 0;

  return (
    <Link
      href={`/learn/tracks/${track.slug}`}
      className="pr-learn-deferred-row group grid min-h-28 gap-4 py-5 transition active:bg-surfaceSubtle/60 hover:bg-surfaceSubtle/60 sm:grid-cols-[160px_minmax(0,1fr)_150px_24px] sm:items-center sm:px-3"
    >
      <TopicArt subject={track.title} className="aspect-[2/1] sm:aspect-[4/3]" />
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-base font-semibold text-textPrimary">{track.title}</span>
          {track.is_premium ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-textSecondary">
              <LockKeyhole className="h-3.5 w-3.5" aria-hidden /> Premium
            </span>
          ) : null}
        </span>
        <span className="mt-1 block max-w-2xl text-sm leading-6 text-textSecondary">{track.description}</span>
        <span className="mt-2 block text-xs text-textTertiary">
          {formatLabel(track.level)} · {track.course_count} course{track.course_count === 1 ? "" : "s"} · {track.lesson_count} lessons · About {track.estimated_minutes} min
        </span>
      </span>

      <span className="block">
        {progressKnown ? (
          <>
            <span className="flex items-center justify-between gap-3 text-xs text-textSecondary">
              <span>{progressPct > 0 ? "Continue" : "Not started"}</span>
              <span className="tabular-nums">{completedLessons}/{track.lesson_count}</span>
            </span>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-surfaceMuted" role="progressbar" aria-label={`${track.title}: ${progressPct}% complete`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPct}>
              <span className="block h-full bg-primary" style={{ width: `${progressPct}%` }} />
            </span>
          </>
        ) : (
          <span className="text-xs leading-5 text-textTertiary">{signedIn ? "Progress temporarily unavailable" : "Sign in to keep progress"}</span>
        )}
      </span>
      <ArrowRight className="hidden h-4 w-4 text-textTertiary transition group-hover:translate-x-1 group-hover:text-primary sm:block" aria-hidden />
    </Link>
  );
}

function formatLabel(value: string): string {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
