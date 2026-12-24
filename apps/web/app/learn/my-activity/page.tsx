"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "../../lib/auth";
import { learningApi, type Activity, type ProgressSummary } from "../../lib/learning";
import { LearningLoadError, LearningPageSkeleton } from "../ui";

export default function MyActivityPage() {
  const { token, ready, isAuthenticated } = useAuth();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [partialError, setPartialError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!ready) return;
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    setPartialError(null);
    Promise.allSettled([learningApi.activity(token), learningApi.progress(token)])
      .then(([activityResult, progressResult]) => {
        if (!active) return;
        if (activityResult.status === "fulfilled") setActivity(activityResult.value); else setActivity(null);
        if (progressResult.status === "fulfilled") setProgress(progressResult.value); else setProgress(null);
        if (activityResult.status === "rejected" && progressResult.status === "rejected") {
          setError("Your activity could not load. Check your connection and try again.");
        } else if (activityResult.status === "rejected" || progressResult.status === "rejected") {
          setPartialError("Some progress details could not load. The available activity is shown below.");
        }
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, token, retryKey]);

  if (!ready) return <LearningPageSkeleton label="Loading your learning activity" />;

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-5xl">
        <header className="max-w-3xl border-b border-border pb-7">
          <h1 className="text-3xl font-semibold leading-tight text-textPrimary sm:text-4xl">Keep your learning record.</h1>
          <p className="mt-3 text-base leading-7 text-textSecondary">Sign in to see completed lessons, practice, XP, and reflections in one place. Browsing every open track stays available without an account.</p>
          <Link href="/learn/tracks" className="mt-6 inline-flex min-h-11 items-center rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">
            Browse tracks
          </Link>
        </header>
      </div>
    );
  }

  if (loading) return <LearningPageSkeleton label="Loading your learning activity" />;
  if (error) return <LearningLoadError message={error} onRetry={() => setRetryKey((value) => value + 1)} />;

  const stats = [
    { label: "Total XP", value: progress?.total_xp ?? activity?.total_xp ?? 0 },
    { label: "Day streak", value: progress?.streak.current_streak_days ?? 0 },
    { label: "Lessons completed", value: progress?.completed_lessons.length ?? 0 },
    { label: "Simulations", value: progress?.simulations_completed ?? 0 },
    { label: "Journal reflections", value: progress?.journal_reflections_completed ?? 0 },
    { label: "Badges", value: progress?.badges.length ?? 0 }
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <header className="max-w-3xl border-b border-border pb-7">
        <h1 className="text-3xl font-semibold leading-tight text-textPrimary sm:text-4xl">Review your learning activity.</h1>
        <p className="mt-3 text-base leading-7 text-textSecondary">See what you completed and where to continue. XP records learning effort, never investment performance.</p>
      </header>

      {partialError ? <p className="border-b border-border py-4 text-sm text-textSecondary" role="status">{partialError}</p> : null}

      <section className="pt-8" aria-labelledby="activity-summary-title">
        <h2 id="activity-summary-title" className="text-2xl font-semibold text-textPrimary">Progress at a glance</h2>
        <dl className="mt-5 grid grid-cols-2 border-l border-t border-border sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="min-h-28 border-b border-r border-border p-4 sm:p-5">
              <dt className="text-sm text-textSecondary">{stat.label}</dt>
              <dd className="mt-2 text-2xl font-semibold tabular-nums text-textPrimary">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-x-10 gap-y-10 pt-10 lg:grid-cols-2">
        <ActivitySection title="Completed lessons" empty="No completed lessons yet.">
          {progress && progress.completed_lessons.length > 0 ? (
            <ul className="divide-y divide-border border-y border-border">
              {progress.completed_lessons.slice(0, 12).map((lesson) => (
                <li key={lesson.id} className="py-4 text-sm text-textPrimary">
                  <span className="font-semibold">{lesson.lesson_title}</span>
                  <span className="mt-1 block text-xs text-textTertiary">{lesson.track_slug}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </ActivitySection>

        <ActivitySection title="Recent XP" empty="No XP events yet.">
          {activity && activity.xp_events.length > 0 ? (
            <ul className="divide-y divide-border border-y border-border">
              {activity.xp_events.slice(0, 12).map((event) => (
                <li key={event.id} className="flex min-h-14 items-center justify-between gap-4 py-3 text-sm">
                  <span className="capitalize text-textSecondary">{event.source_type.replace(/_/g, " ")}</span>
                  <span className="font-semibold tabular-nums text-emerald">+{event.xp_amount} XP</span>
                </li>
              ))}
            </ul>
          ) : null}
        </ActivitySection>
      </div>

      {progress && progress.badges.length > 0 ? (
        <section className="pt-10" aria-labelledby="activity-badges-title">
          <h2 id="activity-badges-title" className="text-2xl font-semibold text-textPrimary">Badges</h2>
          <ul className="mt-5 divide-y divide-border border-y border-border">
            {progress.badges.map((item) => <li key={item.id} className="py-4 text-sm font-semibold text-textPrimary">{item.badge.name}</li>)}
          </ul>
        </section>
      ) : null}

      {activity && activity.assessment_results.length > 0 ? (
        <section className="pt-10" aria-labelledby="activity-assessments-title">
          <h2 id="activity-assessments-title" className="text-2xl font-semibold text-textPrimary">Assessment results</h2>
          <ul className="mt-5 divide-y divide-border border-y border-border">
            {activity.assessment_results.map((result) => (
              <li key={result.id} className="flex min-h-16 items-center justify-between gap-4 py-3 text-sm">
                <span className="capitalize font-semibold text-textPrimary">{result.assessment_kind.replace(/_/g, " ")}</span>
                <span className="text-textSecondary">{result.result_label || `${result.score}%`}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function ActivitySection({ title, empty, children }: { title: string; empty: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl font-semibold text-textPrimary">{title}</h2>
      <div className="mt-5">
        {children || <p className="border-y border-border py-6 text-sm text-textSecondary">{empty}</p>}
      </div>
    </section>
  );
}
