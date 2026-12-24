"use client";

import { ArrowRight, ChevronLeft, LockKeyhole, Share2 } from "lucide-react";
import Link from "next/link";
import TopicArt from "../../../components/TopicArt";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "../../../lib/auth";
import { learningApi, type CourseDetail, type LessonSummary, type PracticeSetListItem } from "../../../lib/learning";
import { LearningLoadError, LearningPageSkeleton, PremiumGate } from "../../ui";

export default function CourseDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug as string;
  const { token, ready } = useAuth();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [completedLessonIds, setCompletedLessonIds] = useState<number[] | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!ready || !slug) return;
    let active = true;
    setLoading(true);
    setError(null);
    learningApi
      .course(slug, token)
      .then((data) => active && setCourse(data))
      .catch(() => active && setError("Could not load this course."))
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

  if (loading || !ready) return <LearningPageSkeleton label="Loading course" showBack />;
  if (error || !course) return <LearningLoadError message={error || "This course is not available."} onRetry={() => setRetryKey((value) => value + 1)} />;

  const completedCount = completedLessonIds ? course.lessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length : 0;
  const firstOpen = course.lessons.find((lesson) => !lesson.locked && !completedLessonIds?.includes(lesson.id)) || course.lessons.find((lesson) => !lesson.locked);
  const lessonXp = course.lessons.reduce((sum, lesson) => sum + lesson.xp_reward, 0);
  const practiceXp = course.practice_sets.reduce((sum, practice) => sum + practice.xp_reward, 0);
  const simulationCount = course.lessons.filter((lesson) => isSimulation(lesson.lesson_type)).length;
  const totalXp = lessonXp + practiceXp;
  const courseComplete = course.lessons.length > 0 && completedCount === course.lessons.length;
  const courseFacts = [
    formatLabel(course.track.level),
    `${course.lessons.length} lesson${course.lessons.length === 1 ? "" : "s"}`,
    ...(simulationCount > 0 ? [`${simulationCount} simulation${simulationCount === 1 ? "" : "s"}`] : []),
    ...(course.practice_sets.length > 0
      ? [`${course.practice_sets.length} practice checkpoint${course.practice_sets.length === 1 ? "" : "s"}`]
      : []),
    `About ${course.estimated_minutes} min`,
    ...(totalXp > 0 ? [`${totalXp} XP`] : [])
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <Link href={`/learn/tracks/${course.track.slug}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-textSecondary transition hover:text-textPrimary">
        <ChevronLeft className="h-4 w-4" aria-hidden /> {course.track.title}
      </Link>

      <header className="grid gap-x-8 border-b border-border pb-8 pt-3 md:grid-cols-[minmax(0,1fr)_280px]">
        <div className="max-w-3xl">
          <h1 className="pr-page-title">{course.title}</h1>
          <p className="mt-4 text-base leading-7 text-textSecondary">{course.description}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-textTertiary">
            {courseFacts.map((fact, index) => (
              <span className="contents" key={fact}>
                {index > 0 ? <span aria-hidden>·</span> : null}
                <span>{fact}</span>
              </span>
            ))}
            {course.is_premium ? <><span aria-hidden>·</span><span className="inline-flex items-center gap-1 font-semibold"><LockKeyhole className="h-3.5 w-3.5" aria-hidden /> Premium</span></> : null}
          </p>
          {completedLessonIds ? <p className="mt-1 text-sm text-textSecondary">{completedCount} of {course.lessons.length} lessons complete</p> : null}
        </div>

        <div className="mt-6 flex flex-wrap items-start gap-2">
          {firstOpen ? (
            <Link href={`/learn/lessons/${firstOpen.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">
              {courseComplete ? "Review course" : completedCount > 0 ? "Continue course" : "Start course"} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : course.lessons.length > 0 ? (
            <button type="button" onClick={() => setGateOpen(true)} className="inline-flex min-h-11 items-center rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">Unlock lessons</button>
          ) : (
            <button type="button" disabled className="inline-flex min-h-11 items-center rounded-[6px] bg-surfaceMuted px-5 text-sm font-semibold text-textSecondary">Lessons coming soon</button>
          )}
          <button type="button" onClick={() => void shareCurrentPage(course.title)} className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-borderStrong text-textPrimary transition hover:bg-surfaceSubtle" aria-label="Share course">
            <Share2 className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <TopicArt subject={course.title} className="mt-6 aspect-[2/1] md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:aspect-square" priority />
      </header>

      <nav aria-label="Course support" className="flex flex-wrap gap-x-6 gap-y-2 border-b border-border py-4 text-sm">
        <span className="inline-flex min-h-11 w-full items-center text-textSecondary sm:w-auto">No prerequisite course required</span>
        <Link href={course.practice_sets.length > 0 ? "#practice-checkpoints" : "/learn/practice"} className="inline-flex min-h-11 min-w-11 items-center justify-center font-semibold text-primary underline underline-offset-4">
          {course.practice_sets.length > 0 ? "Course practice" : "Practice library"}
        </Link>
        <Link href="/learn/resources" className="inline-flex min-h-11 min-w-11 items-center justify-center font-semibold text-primary underline underline-offset-4">Guides</Link>
        <Link href="/product-passports" className="inline-flex min-h-11 min-w-11 items-center justify-center font-semibold text-primary underline underline-offset-4">Product passports</Link>
      </nav>

      <section className="pt-8" aria-labelledby="course-outline-title">
        <h2 id="course-outline-title" className="text-2xl font-semibold text-textPrimary">Course outline</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-textSecondary">Follow the activities in order. Practice checkpoints appear beside the lessons they reinforce.</p>
        {course.lessons.length + course.practice_sets.length > 0 ? (
          <ol id="practice-checkpoints" className="mt-5 divide-y divide-border border-y border-border">
            {course.lessons.map((lesson, index) => (
              <li key={lesson.id}>
                <CourseActivityRow lesson={lesson} index={index + 1} completed={completedLessonIds ? completedLessonIds.includes(lesson.id) : null} signedIn={Boolean(token)} onLockedClick={() => setGateOpen(true)} />
              </li>
            ))}
            {course.practice_sets.map((practice, index) => (
              <li key={practice.id}>
                <PracticeCheckpointRow practice={practice} index={course.lessons.length + index + 1} onLockedClick={() => setGateOpen(true)} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-5 border-y border-border py-8 text-sm text-textSecondary">Lessons for this course are not published yet.</p>
        )}
      </section>

      <PremiumGate open={gateOpen} onClose={() => setGateOpen(false)} />
    </div>
  );
}

function CourseActivityRow({ lesson, index, completed, signedIn, onLockedClick }: { lesson: LessonSummary; index: number; completed: boolean | null; signedIn: boolean; onLockedClick: () => void }) {
  const className = "pr-learn-deferred-row group grid min-h-32 w-full grid-cols-[36px_minmax(0,1fr)] gap-4 py-5 text-left transition active:bg-surfaceSubtle/60 hover:bg-surfaceSubtle/60 sm:grid-cols-[44px_minmax(0,1fr)_180px_24px] sm:items-center sm:px-3";
  const content = (
    <>
      <span className="text-sm font-semibold tabular-nums text-textTertiary">{String(index).padStart(2, "0")}</span>
      <span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-base font-semibold text-textPrimary">{lesson.title}</span>
          {lesson.locked ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-textSecondary"><LockKeyhole className="h-3.5 w-3.5" aria-hidden /> Locked</span> : null}
        </span>
        <span className="mt-1 block max-w-2xl text-sm leading-6 text-textSecondary">{lesson.summary || lesson.body}</span>
        <span className="mt-2 block text-xs text-textTertiary">{activityLabel(lesson.lesson_type)} · About {lesson.estimated_minutes} min · {lesson.xp_reward} XP</span>
      </span>
      <span className="col-span-2 text-xs leading-5 text-textTertiary sm:col-span-1">
        {completed == null ? (signedIn ? "Progress temporarily unavailable" : "Sign in to keep progress") : completed ? "Complete · Review" : "Not started"}
      </span>
      <ArrowRight className="hidden h-4 w-4 text-textTertiary transition group-hover:translate-x-1 group-hover:text-primary sm:block" aria-hidden />
    </>
  );

  if (lesson.locked) {
    return <button type="button" onClick={onLockedClick} className={className}>{content}</button>;
  }
  return <Link href={`/learn/lessons/${lesson.id}`} className={className}>{content}</Link>;
}

function PracticeCheckpointRow({ practice, index, onLockedClick }: { practice: PracticeSetListItem; index: number; onLockedClick: () => void }) {
  const className = "pr-learn-deferred-row group grid min-h-28 w-full grid-cols-[36px_minmax(0,1fr)] gap-4 py-5 text-left transition active:bg-surfaceSubtle/60 hover:bg-surfaceSubtle/60 sm:grid-cols-[44px_minmax(0,1fr)_180px_24px] sm:items-center sm:px-3";
  const content = (
    <>
      <span className="text-sm font-semibold tabular-nums text-primary">{String(index).padStart(2, "0")}</span>
      <span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-base font-semibold text-textPrimary">{practice.title}</span>
          {practice.locked ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-textSecondary"><LockKeyhole className="h-3.5 w-3.5" aria-hidden /> Locked</span> : null}
        </span>
        <span className="mt-1 block max-w-2xl text-sm leading-6 text-textSecondary">{practice.description}</span>
        <span className="mt-2 block text-xs font-semibold text-primary">Practice checkpoint</span>
      </span>
      <span className="col-span-2 text-xs leading-5 text-textTertiary sm:col-span-1">{practice.question_count} question{practice.question_count === 1 ? "" : "s"} · {practice.xp_reward} XP</span>
      <ArrowRight className="hidden h-4 w-4 text-textTertiary transition group-hover:translate-x-1 group-hover:text-primary sm:block" aria-hidden />
    </>
  );

  if (practice.locked) {
    return <button type="button" onClick={onLockedClick} className={className}>{content}</button>;
  }
  return <Link href={`/learn/practice/${practice.id}`} className={className}>{content}</Link>;
}

function isSimulation(type: string) {
  const value = type.toLowerCase();
  return value.includes("simulation") || value.includes("simulator");
}

function activityLabel(type: string) {
  if (isSimulation(type)) return "Simulation";
  if (type.toLowerCase().includes("quiz")) return "Knowledge check";
  if (type.toLowerCase().includes("journal")) return "Reflection";
  if (type.toLowerCase().includes("checklist")) return "Decision checklist";
  return "Lesson";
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
