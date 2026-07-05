"use client";

import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Clock3,
  FileText,
  GraduationCap,
  LockKeyhole,
  MoreHorizontal,
  PenLine,
  Play,
  Share2,
  ShieldCheck,
  UserRound
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { useAuth } from "../../../lib/auth";
import { learningApi, type CourseOutline, type LessonSummary, type TrackOutline } from "../../../lib/learning";
import { PremiumGate } from "../../ui";

type DetailIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

export default function TrackDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug as string;
  const { token, ready } = useAuth();
  const [track, setTrack] = useState<TrackOutline | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!ready || !slug) return;
    let active = true;
    setLoading(true);
    learningApi
      .trackOutline(slug, token)
      .then((data) => active && setTrack(data))
      .catch(() => active && setError("Could not load this track."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, slug, token]);

  if (loading || !ready) return <p className="text-sm text-textSecondary">Loading track...</p>;
  if (error || !track) return <p className="rounded-lg border border-danger/15 bg-danger/[0.06] px-4 py-3 text-sm text-danger">{error || "Not found."}</p>;

  const lessonCount = track.courses.reduce(
    (sum, course) => sum + course.lessons.length + course.modules.reduce((s, module) => s + module.lessons.length, 0),
    0
  );
  const simCount = countLessonType(track, "simulation") + countLessonType(track, "simulator");
  const journalCount = countLessonType(track, "journal_prompt");
  const xpAvailable = lessonCount * 10;
  const startHref = firstLessonHref(track);

  async function saveTrack() {
    if (!token || !track) {
      setGateOpen(false);
      return;
    }
    try {
      await learningApi.saveLibrary(track.id, token);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <TrackHero
        track={track}
        lessonCount={lessonCount}
        simCount={simCount}
        journalCount={journalCount}
        xpAvailable={xpAvailable}
        startHref={startHref}
        saved={saved}
        token={token}
        onSave={saveTrack}
        onLockedClick={() => setGateOpen(true)}
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
        <main className="space-y-5">
          <section className="rounded-lg border border-border bg-surface p-5 shadow-card">
            <h2 className="text-base font-semibold text-textPrimary">Description</h2>
            <p className="mt-2 text-sm leading-6 text-textSecondary">{track.description}</p>
            <div className="mt-4 grid gap-2 border-t border-border pt-4 text-sm text-textSecondary sm:grid-cols-3">
              <MiniOutcome icon={ShieldCheck} label="Check risk, fees, and provider status" />
              <MiniOutcome icon={BookOpen} label="Practice with lessons and scenarios" />
              <MiniOutcome icon={PenLine} label="Reflect before any money moves" />
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-textTertiary">Course outline</p>
              <h2 className="mt-1 text-xl font-semibold text-textPrimary">{track.title} chapters</h2>
            </div>
            {track.courses.map((course, index) => (
              <CourseChapterCard key={course.id} course={course} index={index + 1} onLockedClick={() => setGateOpen(true)} />
            ))}
          </section>
        </main>

        <TrackSidebar track={track} saved={saved} token={token} onSave={saveTrack} />
      </div>

      <PremiumGate open={gateOpen} onClose={() => setGateOpen(false)} />
    </div>
  );
}

function TrackHero({
  track,
  lessonCount,
  simCount,
  journalCount,
  xpAvailable,
  startHref,
  saved,
  token,
  onSave,
  onLockedClick
}: {
  track: TrackOutline;
  lessonCount: number;
  simCount: number;
  journalCount: number;
  xpAvailable: number;
  startHref: string | null;
  saved: boolean;
  token: string | null;
  onSave: () => void;
  onLockedClick: () => void;
}) {
  return (
    <section className="overflow-hidden rounded-lg bg-surfaceInk p-6 text-white shadow-soft sm:p-7">
      <Link href="/learn/tracks" className="inline-flex items-center gap-1.5 text-xs font-semibold text-bannerMuted transition hover:text-white">
        <ChevronLeft className="h-4 w-4" aria-hidden />
        All tracks
      </Link>
      <div className="mt-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-bannerMuted">Interactive track</p>
        <h1 className="mt-2 text-2xl font-semibold leading-tight sm:text-3xl">{track.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="inline-flex items-center gap-2">
            <LevelMeter level={track.level} />
            {formatLabel(track.level)}
          </span>
          <span className="text-bannerMuted">Updated learning route</span>
          {track.is_premium ? <span className="rounded-[4px] bg-gold px-2 py-1 text-[11px] font-bold text-surfaceInk">Premium</span> : null}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {startHref ? (
          <Link href={startHref} className="inline-flex min-h-10 items-center justify-center rounded-[4px] bg-accent px-5 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90">
            Start
          </Link>
        ) : (
          <button type="button" onClick={onLockedClick} className="inline-flex min-h-10 items-center justify-center rounded-[4px] bg-accent px-5 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90">
            Start
          </button>
        )}
        <button
          type="button"
          onClick={token ? onSave : onLockedClick}
          className="inline-flex min-h-10 items-center justify-center rounded-[4px] border border-white/30 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          {saved ? "Saved" : token ? "Save" : "Sign in to save"}
        </button>
        <button
          type="button"
          onClick={() => void shareCurrentPage(track.title)}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[4px] border border-white/30 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          <Share2 className="h-4 w-4" aria-hidden />
          Share
        </button>
        <button type="button" aria-label="More track actions" className="inline-flex min-h-10 w-10 items-center justify-center rounded-[4px] border border-white/30 text-white transition hover:bg-white/10">
          <MoreHorizontal className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        <HeroStat icon={Clock3} label={`About ${track.estimated_minutes} min`} />
        <HeroStat icon={BookOpen} label={`${lessonCount} lesson${lessonCount === 1 ? "" : "s"}`} />
        <HeroStat icon={Play} label={`${simCount} simulation${simCount === 1 ? "" : "s"}`} />
        <HeroStat icon={PenLine} label={`${journalCount} journal prompt${journalCount === 1 ? "" : "s"}`} />
        <HeroStat icon={Award} label={`${xpAvailable} XP`} tone="gold" />
      </div>
    </section>
  );
}

function CourseChapterCard({ course, index, onLockedClick }: { course: CourseOutline; index: number; onLockedClick: () => void }) {
  const [open, setOpen] = useState(false);
  const moduleLessons = course.modules.flatMap((module) => module.lessons);
  const allLessons = [...moduleLessons, ...course.lessons];
  const startHref = firstLessonHrefFromCourse(course);
  const locked = !startHref && allLessons.some((lesson) => lesson.locked);

  return (
    <article className="rounded-lg border border-border bg-surface p-5 shadow-card">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surfaceSubtle text-xs font-semibold text-textSecondary">{index}</span>
            <h3 className="text-base font-semibold text-textPrimary">{course.title}</h3>
            <span className={`rounded-[4px] px-2 py-0.5 text-[11px] font-semibold ${locked ? "bg-surfaceSubtle text-textSecondary" : "bg-greenSoft text-primary"}`}>
              {locked ? "Locked" : "Available"}
            </span>
          </div>
          <p className="mt-4 text-sm leading-6 text-textPrimary">{course.description}</p>
        </div>
        <div className="sm:pt-5">
          <ProgressMini value={0} />
          <p className="mt-3 text-xs text-textTertiary">
            {allLessons.length} lesson{allLessons.length === 1 ? "" : "s"} - About {course.estimated_minutes} min
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <button type="button" onClick={() => setOpen((value) => !value)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-info transition hover:text-primary">
          {open ? "Hide chapter details" : "View chapter details"}
          <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
        {startHref ? (
          <Link href={startHref} className="inline-flex min-h-9 items-center justify-center rounded-[4px] bg-accent px-4 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90">
            Start course
          </Link>
        ) : (
          <button type="button" onClick={onLockedClick} className="inline-flex min-h-9 items-center justify-center rounded-[4px] bg-accent px-4 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90">
            Start course
          </button>
        )}
      </div>

      {open ? (
        <div className="mt-4 border-t border-border pt-4">
          <ul className="divide-y divide-border">
            {allLessons.map((lesson) => (
              <LessonRow key={lesson.id} lesson={lesson} onLockedClick={onLockedClick} />
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

function LessonRow({ lesson, onLockedClick }: { lesson: LessonSummary; onLockedClick: () => void }) {
  const content = (
    <div className="flex min-h-10 items-center justify-between gap-4 py-2.5">
      <div className="flex min-w-0 items-center gap-3">
        <LessonKindIcon type={lesson.lesson_type} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-textPrimary">{lesson.title}</p>
          <p className="text-xs text-textTertiary">About {lesson.estimated_minutes} min</p>
        </div>
      </div>
      <div className="flex flex-none items-center gap-3">
        <span className="text-sm font-semibold text-textSecondary">{lesson.xp_reward} XP</span>
        {lesson.locked ? <LockKeyhole className="h-4 w-4 text-textTertiary" aria-hidden /> : null}
      </div>
    </div>
  );
  if (lesson.locked) {
    return (
      <li>
        <button type="button" onClick={onLockedClick} className="block w-full text-left">
          {content}
        </button>
      </li>
    );
  }
  return (
    <li>
      <Link href={`/learn/lessons/${lesson.id}`} className="block">
        {content}
      </Link>
    </li>
  );
}

function LessonKindIcon({ type }: { type: string }) {
  const value = type.toLowerCase();
  const Icon = value.includes("quiz")
    ? Award
    : value.includes("simulation") || value.includes("simulator")
      ? Play
      : value.includes("journal")
        ? PenLine
        : BookOpen;
  return (
    <span className="flex h-5 w-5 flex-none items-center justify-center text-primary">
      <Icon className="h-4 w-4" aria-hidden />
    </span>
  );
}

function TrackSidebar({ track, saved, token, onSave }: { track: TrackOutline; saved: boolean; token: string | null; onSave: () => void }) {
  return (
    <aside className="space-y-3 lg:sticky lg:top-24">
      <SidePanel title="Share" icon={Share2}>
        <button
          type="button"
          onClick={() => void shareCurrentPage(track.title)}
          className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-[4px] bg-primary px-3 text-sm font-semibold text-white transition hover:bg-primaryDark"
        >
          <Share2 className="h-4 w-4" aria-hidden />
          Copy route link
        </button>
        <button type="button" onClick={token ? onSave : undefined} className="mt-2 inline-flex min-h-9 w-full items-center justify-center rounded-[4px] border border-border px-3 text-sm font-semibold text-textPrimary transition hover:bg-surfaceSubtle">
          {saved ? "Saved to library" : token ? "Save to library" : "Sign in to save"}
        </button>
      </SidePanel>

      <SidePanel title="Prerequisites" icon={GraduationCap}>
        <p className="flex gap-2 text-sm leading-6 text-textSecondary">
          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden />
          None required. Start with Money Foundations if you are new to investing terms.
        </p>
      </SidePanel>

      <SidePanel title="Resources" icon={FileText}>
        <div className="space-y-2">
          <SidebarLink href="/learn/resources" title="Guides and glossary" label="Reference" />
          <SidebarLink href="/learn/practice" title="Practice scenarios" label="Exercises" />
          <SidebarLink href="/product-passports" title="Product passports" label="Reference" />
        </div>
      </SidePanel>

      <SidePanel title="Professional review" icon={ShieldCheck}>
        <p className="text-sm leading-6 text-textSecondary">Prepare questions before sharing any private plan with a verified professional.</p>
        <Link href="/professional/dashboard" className="mt-3 inline-block text-sm font-semibold text-primary underline">
          Request scoped review
        </Link>
      </SidePanel>

      <SidePanel title="Instructors" icon={UserRound}>
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-greenSoft text-sm font-bold text-primary">PR</span>
          <div>
            <p className="text-sm font-semibold text-textPrimary">PesaRoute Learning</p>
            <p className="text-xs text-textTertiary">Education content team</p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-6 text-textSecondary">Kenya-first investing literacy for checking risk, liquidity, fees, and product status.</p>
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

function MiniOutcome({ icon: Icon, label }: { icon: DetailIcon; label: string }) {
  return (
    <p className="flex gap-2">
      <Icon className="mt-0.5 h-4 w-4 flex-none text-primary" aria-hidden />
      <span>{label}</span>
    </p>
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

function countLessonType(track: TrackOutline, type: string): number {
  return track.courses.reduce(
    (sum, course) =>
      sum +
      course.lessons.filter((lesson) => lesson.lesson_type === type).length +
      course.modules.reduce((s, module) => s + module.lessons.filter((lesson) => lesson.lesson_type === type).length, 0),
    0
  );
}

function firstLessonHref(track: TrackOutline): string | null {
  for (const course of track.courses) {
    const href = firstLessonHrefFromCourse(course);
    if (href) return href;
  }
  return null;
}

function firstLessonHrefFromCourse(course: CourseOutline): string | null {
  const lessons = [...course.modules.flatMap((module) => module.lessons), ...course.lessons];
  const lesson = lessons.find((item) => !item.locked);
  return lesson ? `/learn/lessons/${lesson.id}` : null;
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
