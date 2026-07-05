"use client";

import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Clock3,
  Database,
  FileText,
  GraduationCap,
  LockKeyhole,
  MoreHorizontal,
  Play,
  Share2,
  UserRound
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { useAuth } from "../../../lib/auth";
import { learningApi, type CourseDetail, type LessonSummary } from "../../../lib/learning";
import { PremiumGate } from "../../ui";

type DetailIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

export default function CourseDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug as string;
  const { token, ready } = useAuth();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);

  useEffect(() => {
    if (!ready || !slug) return;
    let active = true;
    setLoading(true);
    learningApi
      .course(slug, token)
      .then((data) => active && setCourse(data))
      .catch(() => active && setError("Could not load this course."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, slug, token]);

  if (loading || !ready) return <p className="text-sm text-textSecondary">Loading course...</p>;
  if (error || !course) return <p className="rounded-lg border border-danger/15 bg-danger/[0.06] px-4 py-3 text-sm text-danger">{error || "Not found."}</p>;

  const firstOpen = course.lessons.find((lesson) => !lesson.locked);
  const xp = course.lessons.reduce((sum, lesson) => sum + lesson.xp_reward, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <CourseHero course={course} firstOpen={firstOpen} xp={xp} onLockedClick={() => setGateOpen(true)} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
        <main className="space-y-5">
          <section className="rounded-lg border border-border bg-surface p-5 shadow-card">
            <h2 className="text-base font-semibold text-textPrimary">Description</h2>
            <p className="mt-2 text-sm leading-6 text-textSecondary">{course.description}</p>
            {course.lessons.length > 0 ? (
              <div className="mt-5 border-t border-border pt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-textTertiary">This course covers</p>
                <ul className="mt-3 grid gap-2 text-sm text-textSecondary sm:grid-cols-2">
                  {course.lessons.slice(0, 4).map((lesson) => (
                    <li key={lesson.id} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden />
                      <span>{lesson.summary || lesson.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          <section className="space-y-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-textTertiary">Lessons</p>
              <h2 className="mt-1 text-xl font-semibold text-textPrimary">Course chapters</h2>
            </div>
            {course.lessons.map((lesson, index) => (
              <LessonChapterCard key={lesson.id} lesson={lesson} index={index + 1} onLockedClick={() => setGateOpen(true)} />
            ))}
          </section>
        </main>

        <CourseSidebar course={course} xp={xp} />
      </div>

      <PremiumGate open={gateOpen} onClose={() => setGateOpen(false)} />
    </div>
  );
}

function CourseHero({
  course,
  firstOpen,
  xp,
  onLockedClick
}: {
  course: CourseDetail;
  firstOpen: LessonSummary | undefined;
  xp: number;
  onLockedClick: () => void;
}) {
  return (
    <section className="overflow-hidden rounded-lg bg-surfaceInk p-6 text-white shadow-soft sm:p-7">
      <Link href={`/learn/tracks/${course.track.slug}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-bannerMuted transition hover:text-white">
        <ChevronLeft className="h-4 w-4" aria-hidden />
        {course.track.title}
      </Link>
      <div className="mt-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-bannerMuted">Interactive course</p>
        <h1 className="mt-2 text-2xl font-semibold leading-tight sm:text-3xl">{course.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="inline-flex items-center gap-2">
            <LevelMeter level={course.track.level} />
            {formatLabel(course.track.level)}
          </span>
          <span className="text-bannerMuted">Part of {course.track.title}</span>
          {course.is_premium ? <span className="rounded-[4px] bg-gold px-2 py-1 text-[11px] font-bold text-surfaceInk">Premium</span> : null}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {firstOpen ? (
          <Link href={`/learn/lessons/${firstOpen.id}`} className="inline-flex min-h-10 items-center justify-center rounded-[4px] bg-accent px-5 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90">
            Start
          </Link>
        ) : (
          <button type="button" onClick={onLockedClick} className="inline-flex min-h-10 items-center justify-center rounded-[4px] bg-accent px-5 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90">
            Start
          </button>
        )}
        <Link href="/learn/practice" className="inline-flex min-h-10 items-center justify-center rounded-[4px] border border-white/30 px-4 text-sm font-semibold text-white transition hover:bg-white/10">
          Practice
        </Link>
        <button
          type="button"
          onClick={() => void shareCurrentPage(course.title)}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[4px] border border-white/30 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          <Share2 className="h-4 w-4" aria-hidden />
          Share
        </button>
        <button type="button" aria-label="More course actions" className="inline-flex min-h-10 w-10 items-center justify-center rounded-[4px] border border-white/30 text-white transition hover:bg-white/10">
          <MoreHorizontal className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        <HeroStat icon={Clock3} label={`About ${course.estimated_minutes} min`} />
        <HeroStat icon={BookOpen} label={`${course.lessons.length} lesson${course.lessons.length === 1 ? "" : "s"}`} />
        <HeroStat icon={Play} label="Interactive lessons" />
        <HeroStat icon={Award} label={`${xp} XP`} tone="gold" />
      </div>
    </section>
  );
}

function LessonChapterCard({ lesson, index, onLockedClick }: { lesson: LessonSummary; index: number; onLockedClick: () => void }) {
  const action = lesson.locked ? (
    <button type="button" onClick={onLockedClick} className="inline-flex min-h-9 items-center justify-center rounded-[4px] bg-accent px-4 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90">
      Start lesson
    </button>
  ) : (
    <Link href={`/learn/lessons/${lesson.id}`} className="inline-flex min-h-9 items-center justify-center rounded-[4px] bg-accent px-4 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90">
      Start lesson
    </Link>
  );

  return (
    <article className="rounded-lg border border-border bg-surface p-5 shadow-card">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surfaceSubtle text-xs font-semibold text-textSecondary">{index}</span>
            <h3 className="text-base font-semibold text-textPrimary">{lesson.title}</h3>
            <span className={`rounded-[4px] px-2 py-0.5 text-[11px] font-semibold ${lesson.locked ? "bg-surfaceSubtle text-textSecondary" : "bg-greenSoft text-primary"}`}>
              {lesson.locked ? "Locked" : "Available"}
            </span>
          </div>
          <p className="mt-4 text-sm leading-6 text-textPrimary">{lesson.summary || lesson.body}</p>
        </div>
        <div className="sm:pt-5">
          <ProgressMini value={0} />
          <p className="mt-3 text-xs text-textTertiary">About {lesson.estimated_minutes} min - {lesson.xp_reward} XP</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div className="flex items-center gap-3 text-sm font-semibold text-textSecondary">
          <LessonKindIcon type={lesson.lesson_type} />
          <span>{lesson.xp_reward} XP</span>
          {lesson.locked ? <LockKeyhole className="h-4 w-4 text-textTertiary" aria-hidden /> : null}
        </div>
        {action}
      </div>
    </article>
  );
}

function LessonKindIcon({ type }: { type: string }) {
  const value = type.toLowerCase();
  const Icon = value.includes("quiz")
    ? Award
    : value.includes("simulation") || value.includes("simulator")
      ? Play
      : value.includes("journal")
        ? FileText
        : BookOpen;
  return (
    <span className="flex h-5 w-5 flex-none items-center justify-center text-primary">
      <Icon className="h-4 w-4" aria-hidden />
    </span>
  );
}

function CourseSidebar({ course, xp }: { course: CourseDetail; xp: number }) {
  return (
    <aside className="space-y-3 lg:sticky lg:top-24">
      <SidePanel title="Share" icon={Share2}>
        <button
          type="button"
          onClick={() => void shareCurrentPage(course.title)}
          className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-[4px] bg-primary px-3 text-sm font-semibold text-white transition hover:bg-primaryDark"
        >
          <Share2 className="h-4 w-4" aria-hidden />
          Copy course link
        </button>
      </SidePanel>

      <SidePanel title="Prerequisites" icon={GraduationCap}>
        <p className="flex gap-2 text-sm leading-6 text-textSecondary">
          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden />
          None required. You can open the parent track whenever you want more context.
        </p>
      </SidePanel>

      <SidePanel title="Resources" icon={FileText}>
        <div className="space-y-2">
          <SidebarLink href="/learn/resources" title="Guides and glossary" label="Reference" />
          <SidebarLink href="/learn/practice" title="Practice scenarios" label="Exercises" />
          <SidebarLink href="/product-passports" title="Product passports" label="Reference" />
        </div>
      </SidePanel>

      <SidePanel title="Part of this track" icon={Database}>
        <Link href={`/learn/tracks/${course.track.slug}`} className="text-sm font-semibold text-primary underline">
          {course.track.title}
        </Link>
        <p className="mt-2 text-xs text-textTertiary">
          {course.lessons.length} lessons - About {course.estimated_minutes} min - {xp} XP
        </p>
      </SidePanel>

      <SidePanel title="Instructors" icon={UserRound}>
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-greenSoft text-sm font-bold text-primary">PR</span>
          <div>
            <p className="text-sm font-semibold text-textPrimary">PesaRoute Learning</p>
            <p className="text-xs text-textTertiary">Course content team</p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-6 text-textSecondary">Lessons focus on educational checks before investment decisions, not execution or personal advice.</p>
      </SidePanel>
    </aside>
  );
}

function HeroStat({ icon: Icon, label, tone = "default" }: { icon: DetailIcon; label: string; tone?: "default" | "gold" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1.5 text-xs font-semibold ${tone === "gold" ? "bg-gold text-surfaceInk" : "bg-white/10 text-white"}`}>
      <Icon className="h-4 w-4" aria-hidden />
      {label}
    </span>
  );
}

function SidePanel({ title, icon: Icon, children }: { title: string; icon: DetailIcon; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-surface p-4 shadow-card">
      <div className="mb-3 flex items-center gap-2">
        <Icon className="h-4 w-4 text-textPrimary" aria-hidden />
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-textPrimary">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function SidebarLink({ href, title, label }: { href: string; title: string; label: string }) {
  return (
    <Link href={href} className="flex items-center justify-between gap-3 rounded-[5px] border border-border px-3 py-2.5 transition hover:border-borderStrong hover:bg-surfaceSubtle">
      <span>
        <span className="block text-sm font-semibold text-textPrimary">{title}</span>
        <span className="block text-[11px] text-textTertiary">{label}</span>
      </span>
      <ChevronDown className="-rotate-90 h-4 w-4 text-textTertiary" aria-hidden />
    </Link>
  );
}

function ProgressMini({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surfaceMuted">
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-7 text-right text-xs text-textTertiary">{pct}%</span>
    </div>
  );
}

function LevelMeter({ level }: { level: string }) {
  const activeBars = levelRank(level);
  return (
    <span className="flex h-4 items-end gap-0.5" aria-hidden>
      {[1, 2, 3].map((bar) => (
        <span
          key={bar}
          className={`w-1 rounded-sm ${bar <= activeBars ? "bg-accent" : "bg-white/20"}`}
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
