"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth";
import { learningApi, type Dashboard, type ProgressSummary, type TrackOutline } from "../lib/learning";
import { LearningLoadError, LearningPageSkeleton } from "./ui";
import TopicArt from "../components/TopicArt";
import LearningFigure from "../components/LearningFigure";
import ColorRibbon from "../components/ColorRibbon";

export default function LearnDashboardPage() {
  const { token, ready } = useAuth();
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [currentOutline, setCurrentOutline] = useState<TrackOutline | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    setLoading(true);
    setError(null);
    learningApi
      .dashboard(token)
      .then((data) => {
        if (!active) return;
        setDashboard(data);
        // Fetch the current track outline so the progress ring shows a REAL %.
        const slug = data.continue_learning?.track.slug ?? data.current_track?.slug;
        if (slug) {
          learningApi
            .trackOutline(slug, token)
            .then((outline) => active && setCurrentOutline(outline))
            .catch(() => undefined);
        }
      })
      .catch(() => active && setError("Could not load your dashboard. Please try again."))
      .finally(() => active && setLoading(false));
    if (token) {
      learningApi
        .progress(token)
        .then((data) => active && setProgress(data))
        .catch(() => undefined);
    } else {
      setProgress(null);
    }
    return () => {
      active = false;
    };
  }, [ready, token, retryKey]);

  if (loading || !ready) {
    return <LearningPageSkeleton label="Loading your learning dashboard" />;
  }
  if (error || !dashboard) {
    return <LearningLoadError message={error || "Your learning dashboard is unavailable."} onRetry={() => setRetryKey((value) => value + 1)} />;
  }

  const continueItem = dashboard.continue_learning;
  const trackSlug = continueItem?.track.slug ?? dashboard.current_track?.slug;

  // Real track completion: completed lessons in this track / total lessons in outline.
  const totalLessons = currentOutline
    ? currentOutline.courses.reduce(
        (sum, course) => sum + course.lessons.length + course.modules.reduce((s, m) => s + m.lessons.length, 0),
        0
      )
    : 0;
  const completedInTrack =
    progress && trackSlug ? progress.completed_lessons.filter((lesson) => lesson.track_slug === trackSlug).length : 0;
  const trackPct = totalLessons > 0 ? Math.round((completedInTrack / totalLessons) * 100) : 0;

  const practiceHref = dashboard.suggested_practice ? `/learn/practice/${dashboard.suggested_practice.id}` : "/learn/practice";
  const practiceTitle = dashboard.review_count > 0
    ? `Review ${dashboard.review_count} lesson${dashboard.review_count === 1 ? "" : "s"}`
    : dashboard.suggested_practice?.title || "Practice a money decision";
  const practiceDescription = dashboard.suggested_practice?.description || "Test what you understand with a short Kenyan scenario.";

  return (
    <div className="mx-auto w-full">
      <header className="border-b border-border">
        <h1 className="pr-page-title">Learn to make a decision you can explain.</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-textSecondary">Follow one route at a time. Each lesson leads to practice, a useful rule, and a clearer product comparison.</p>
        <ColorRibbon variant="accent" />
      </header>

      {continueItem ? (
        <section className="grid gap-6 border-b border-border py-7 sm:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] sm:items-center">
          <TopicArt subject={continueItem.lesson.title} className="aspect-[2/1] sm:aspect-[4/3]" priority />
          <div className="min-w-0">
            <h2 className="text-2xl font-semibold leading-tight text-textPrimary">{continueItem.lesson.title}</h2>
            <p className="mt-2 text-sm leading-6 text-textSecondary">{continueItem.track.title} · {continueItem.course.title} · About {continueItem.lesson.estimated_minutes} min</p>
            <Link href={`/learn/lessons/${continueItem.lesson.id}`} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">
              {trackPct > 0 ? "Continue lesson" : "Start lesson"} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="border-t border-border pt-4 sm:col-start-2">
            {progress && currentOutline ? (
              <>
                <p className="text-2xl font-semibold tabular-nums text-textPrimary">{trackPct}%</p>
                <p className="mt-1 text-sm text-textSecondary">{completedInTrack} of {totalLessons} lessons complete</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surfaceSubtle" aria-label={`${trackPct}% complete`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={trackPct}>
                  <div className="h-full bg-primary" style={{ width: `${trackPct}%` }} />
                </div>
              </>
            ) : (
              <p className="text-sm leading-6 text-textSecondary">{token ? "Progress is temporarily unavailable." : "Sign in to keep progress across devices."}</p>
            )}
          </div>
        </section>
      ) : dashboard.current_track ? (
        <section className="border-b border-border py-8">
          <h2 className="text-2xl font-semibold text-textPrimary">{dashboard.current_track.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-textSecondary">{dashboard.current_track.description}</p>
          <Link href={`/learn/tracks/${dashboard.current_track.slug}`} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">
            Start route <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </section>
      ) : null}

      <section aria-labelledby="next-learning-title" className="pt-8">
        <h2 id="next-learning-title" className="text-xl font-semibold text-textPrimary">Choose your next step</h2>
        <div className="mt-3 divide-y divide-border border-y border-border">
          <NextStepLink href={practiceHref} title={practiceTitle} description={practiceDescription} />
          {dashboard.assessments.length > 0 ? (
            <NextStepLink href="/learn/assessments" title="Assess your starting point" description="Check your money habits, risk comfort, scam awareness, or liquidity needs." />
          ) : null}
          <NextStepLink href="/learn/tracks" title="Browse learning tracks" description="Choose a Kenya-specific route for the decision you are working through." />
        </div>
      </section>
      <section className="pr-diagonal-section pr-diagonal-cool grid gap-8 md:grid-cols-[.8fr_1.2fr] md:items-center">
        <div><h2 className="text-2xl font-semibold text-textPrimary">See the decision, not just the number.</h2><p className="mt-3 text-base leading-7 text-textSecondary">Start with a simple example. Change the costs and see what remains before you compare a real product.</p><Link href="/learn/tracks/money-market-funds" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary">Explore money market funds <ArrowRight size={16} aria-hidden /></Link></div>
        <LearningFigure kind="costs" />
      </section>
    </div>
  );
}

function NextStepLink({ description, href, title }: { description: string; href: string; title: string }) {
  return (
    <Link href={href} className="group flex min-h-20 items-center justify-between gap-5 py-4">
      <span>
        <span className="block text-sm font-semibold text-textPrimary">{title}</span>
        <span className="mt-1 block max-w-2xl text-sm leading-6 text-textSecondary">{description}</span>
      </span>
      <ArrowRight className="h-4 w-4 flex-none text-textTertiary transition group-hover:translate-x-1 group-hover:text-primary" aria-hidden />
    </Link>
  );
}
