"use client";

import { ArrowRight, Bookmark, ChevronLeft, LockKeyhole, Share2 } from "lucide-react";
import Link from "next/link";
import TopicArt from "../../../components/TopicArt";
import ParticleGlobe from "../../../components/ParticleGlobe";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "../../../lib/auth";
import { learningApi, type CourseOutline, type TrackOutline } from "../../../lib/learning";
import { LearningLoadError, LearningPageSkeleton, PremiumGate, SignInModal } from "../../ui";

export default function TrackDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug as string;
  const { token, ready } = useAuth();
  const [track, setTrack] = useState<TrackOutline | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<number[] | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!ready || !slug) return;
    let active = true;
    setLoading(true);
    setError(null);
    learningApi
      .trackOutline(slug, token)
      .then((data) => active && setTrack(data))
      .catch(() => active && setError("Could not load this track."))
      .finally(() => active && setLoading(false));
    if (token) {
      learningApi
        .progress(token)
        .then((data) => active && setCompletedLessonIds(data.completed_lessons.map((lesson) => lesson.id)))
        .catch(() => active && setCompletedLessonIds(null));
    } else {
      setCompletedLessonIds(null);
    }
    return () => {
      active = false;
    };
  }, [ready, slug, token, retryKey]);

  if (loading || !ready) return <LearningPageSkeleton label="Loading learning track" showBack />;
  if (error || !track) return <LearningLoadError message={error || "This learning track is not available."} onRetry={() => setRetryKey((value) => value + 1)} />;

  const lessonCount = track.courses.reduce(
    (sum, course) => sum + course.lessons.length + course.modules.reduce((moduleSum, module) => moduleSum + module.lessons.length, 0),
    0
  );
  const startHref = firstCourseHref(track);

  async function saveTrack(authenticatedToken?: string) {
    const saveToken = authenticatedToken || token;
    if (!saveToken || !track) {
      setSignInOpen(true);
      return;
    }
    if (saving || saved) return;
    setSaving(true);
    setActionError(null);
    try {
      await learningApi.saveLibrary(track.id, saveToken);
      setSaved(true);
    } catch {
      setSaved(false);
      setActionError("This track could not be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/learn/tracks" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-textSecondary transition hover:text-textPrimary">
        <ChevronLeft className="h-4 w-4" aria-hidden /> All tracks
      </Link>

      <header className="grid gap-x-8 border-b border-border pb-8 pt-3 md:grid-cols-[minmax(0,1fr)_280px]">
        <div className="max-w-3xl">
          <h1 className="pr-page-title">{track.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-textSecondary">{track.description}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-textTertiary">
            <span>{formatLabel(track.level)}</span>
            <span aria-hidden>·</span>
            <span>{track.courses.length} course{track.courses.length === 1 ? "" : "s"}</span>
            <span aria-hidden>·</span>
            <span>{lessonCount} lessons</span>
            <span aria-hidden>·</span>
            <span>About {track.estimated_minutes} min</span>
            {track.is_premium ? <><span aria-hidden>·</span><span className="inline-flex items-center gap-1 font-semibold"><LockKeyhole className="h-3.5 w-3.5" aria-hidden /> Premium</span></> : null}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-start gap-2">
          {startHref ? (
            <Link href={startHref} className="inline-flex min-h-11 items-center gap-2 rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">
              Start track <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : track.is_premium ? (
            <button type="button" onClick={() => setGateOpen(true)} className="inline-flex min-h-11 items-center rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">Unlock track</button>
          ) : (
            <button type="button" disabled className="inline-flex min-h-11 items-center rounded-[6px] bg-surfaceMuted px-5 text-sm font-semibold text-textSecondary">Courses coming soon</button>
          )}
          <button type="button" onClick={() => saveTrack()} disabled={saving || saved} className="inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-borderStrong px-4 text-sm font-semibold text-textPrimary transition hover:bg-surfaceSubtle disabled:opacity-60">
            <Bookmark className="h-4 w-4" aria-hidden /> {saved ? "Saved" : saving ? "Saving…" : token ? "Save track" : "Sign in to save"}
          </button>
          <button type="button" onClick={() => void shareCurrentPage(track.title)} className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-borderStrong text-textPrimary transition hover:bg-surfaceSubtle" aria-label="Share track">
            <Share2 className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <TopicArt subject={track.title} className="mt-6 aspect-[2/1] md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:aspect-square" priority />
      </header>

      {actionError ? (
        <div className="flex items-center justify-between gap-4 border-b border-danger/20 py-4" role="alert">
          <p className="text-sm text-danger">{actionError}</p>
          <button type="button" onClick={() => setActionError(null)} className="min-h-11 shrink-0 text-sm font-semibold text-danger underline underline-offset-4">Dismiss</button>
        </div>
      ) : null}

      <nav aria-label="Track support" className="flex flex-wrap gap-x-6 gap-y-2 border-b border-border py-4 text-sm">
        <span className="inline-flex min-h-11 w-full items-center text-textSecondary sm:w-auto">{track.slug === "money-foundations" ? "No prior course required" : "No prior course required; Money Foundations may help with unfamiliar terms"}</span>
        <Link href="/learn/resources" className="inline-flex min-h-11 min-w-11 items-center justify-center font-semibold text-primary underline underline-offset-4">Guides</Link>
        <Link href="/learn/practice" className="inline-flex min-h-11 min-w-11 items-center justify-center font-semibold text-primary underline underline-offset-4">Practice</Link>
        <Link href="/product-passports" className="inline-flex min-h-11 min-w-11 items-center justify-center font-semibold text-primary underline underline-offset-4">Product passports</Link>
      </nav>

      <section className="pt-8" aria-labelledby="track-courses-title">
        <h2 id="track-courses-title" className="text-2xl font-semibold text-textPrimary">Courses</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-textSecondary">Follow the courses in order. Lessons, practice, and simulations stay inside the course flow.</p>
        {track.courses.length > 0 ? (
          <div className="mt-5 divide-y divide-border border-y border-border">
            {track.courses.map((course, index) => (
              <CourseRow key={course.id} course={course} index={index + 1} completedLessonIds={completedLessonIds} signedIn={Boolean(token)} />
            ))}
          </div>
        ) : (
          <p className="mt-5 border-y border-border py-8 text-sm text-textSecondary">Courses for this track are not published yet.</p>
        )}
      </section>

      {/(global|etf|diaspora)/.test(track.slug) ? <div className="mt-10"><ParticleGlobe /></div> : null}
      <PremiumGate open={gateOpen} onClose={() => setGateOpen(false)} />
      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} onSuccess={(authenticatedToken) => saveTrack(authenticatedToken)} />
    </div>
  );
}

function CourseRow({ course, index, completedLessonIds, signedIn }: { course: CourseOutline; index: number; completedLessonIds: number[] | null; signedIn: boolean }) {
  const allLessons = [...course.modules.flatMap((module) => module.lessons), ...course.lessons];
  const locked = allLessons.length > 0 && allLessons.every((lesson) => lesson.locked);
  const completedCount = completedLessonIds ? allLessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length : 0;
  const progressPct = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;

  return (
    <Link href={`/learn/courses/${course.slug}`} className="pr-learn-deferred-row group grid min-h-32 grid-cols-[36px_minmax(0,1fr)] gap-4 py-5 transition active:bg-surfaceSubtle/60 hover:bg-surfaceSubtle/60 sm:grid-cols-[52px_minmax(0,1fr)_190px_24px] sm:items-center sm:px-3">
      <span className="text-sm font-semibold tabular-nums text-textTertiary">{String(index).padStart(2, "0")}</span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-3">
          <span className="text-base font-semibold text-textPrimary">{course.title}</span>
          {locked ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-textSecondary"><LockKeyhole className="h-3.5 w-3.5" aria-hidden /> Locked</span> : null}
        </span>
        <span className="mt-1 block max-w-2xl text-sm leading-6 text-textSecondary">{course.description}</span>
        <span className="mt-2 block text-xs text-textTertiary">{allLessons.length} lesson{allLessons.length === 1 ? "" : "s"} · About {course.estimated_minutes} min</span>
      </span>
      <span className="col-span-2 sm:col-span-1">
        {completedLessonIds ? (
          <>
            <span className="flex justify-between gap-3 text-xs text-textSecondary"><span>{progressPct > 0 ? "Continue" : "Not started"}</span><span className="tabular-nums">{completedCount}/{allLessons.length}</span></span>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-surfaceMuted" role="progressbar" aria-label={`${course.title}: ${progressPct}% complete`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPct}>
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

function firstCourseHref(track: TrackOutline): string | null {
  const course = track.courses[0];
  return course ? `/learn/courses/${course.slug}` : null;
}

function formatLabel(value: string): string {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

async function shareCurrentPage(title: string) {
  const url = window.location.href;
  const nav = navigator as Navigator & { share?: (data: { title: string; url: string }) => Promise<void> };
  if (nav.share) {
    try {
      await nav.share({ title, url });
      return;
    } catch {
      return;
    }
  }
  await navigator.clipboard?.writeText(url);
}
