"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import type { ComponentType, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Lightbulb,
  Menu,
  MapPin,
  ShieldAlert,
  Sparkles,
  X
} from "lucide-react";
import { BrandLockup } from "../../../components/BrandLockup";
import { useAuth } from "../../../lib/auth";
import { learningApi, type CourseDetail, type LessonDetail, type LessonSummary, type StructuredBlock } from "../../../lib/learning";
import { PremiumGate } from "../../ui";

// ---------------------------------------------------------------------------
// A DataCamp-style lesson player, but honest to what PesaRoute is: a money
// DECISION tool, not a code IDE. Teaching "slides" and practice "checkpoints"
// are built from the authored rich blocks the backend already emits
// (docs/learning-rich-content-schema.md) — real worked KES examples, decision
// checklists, and the lesson's own quiz — rendered on Kenya Green tokens.
// ---------------------------------------------------------------------------

type SlideVariant = "hook" | "teaching" | "concept" | "scenario" | "worked" | "caution" | "checklist" | "takeaway" | "premium";

type WorkedExample = {
  title: string;
  amount: string;
  text: string;
  steps: string[];
  result: string;
  assumptions: string[];
};

type Quiz = {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
};

type ActionCta = { kind: "simulator" | "journal" | "professional"; label: string; href?: string };

type SlideStep = {
  kind: "slide";
  variant: SlideVariant;
  eyebrow: string;
  title: string;
  text: string;
  items: string[];
  worked: WorkedExample | null;
};

type ExerciseStep = {
  kind: "exercise";
  title: string;
  quiz: Quiz;
};

type PlayerStep = SlideStep | ExerciseStep;

type LessonAssets = {
  steps: PlayerStep[];
  worked: WorkedExample | null;
  decisionCheck: { title: string; items: string[] } | null;
  actions: ActionCta[];
};

const SLIDE_ICON: Record<SlideVariant, ComponentType<{ className?: string }>> = {
  hook: Sparkles,
  teaching: BookOpen,
  concept: Lightbulb,
  scenario: MapPin,
  worked: Calculator,
  caution: ShieldAlert,
  checklist: ClipboardCheck,
  takeaway: CheckCircle2,
  premium: Sparkles
};

const SLIDE_TONE: Record<SlideVariant, { wrap: string; badge: string }> = {
  hook: { wrap: "bg-surface", badge: "text-primary" },
  teaching: { wrap: "bg-surface", badge: "text-primary" },
  concept: { wrap: "bg-surface", badge: "text-info" },
  scenario: { wrap: "bg-greenSoft/50", badge: "text-primary" },
  worked: { wrap: "bg-surface", badge: "text-primary" },
  caution: { wrap: "bg-amberSoft/50", badge: "text-amber" },
  checklist: { wrap: "bg-surface", badge: "text-primary" },
  takeaway: { wrap: "bg-greenSoft/60", badge: "text-primary" },
  premium: { wrap: "bg-surface", badge: "text-gold" }
};

export default function LessonPlayerPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const id = params?.id as string;
  const { token, ready, isAuthenticated } = useAuth();
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const courseLessons = course?.lessons || [];
  const activeLessonIndex = lesson
    ? Math.max(0, courseLessons.findIndex((item) => item.id === lesson.id))
    : 0;
  const previousLesson = courseLessons[activeLessonIndex - 1] || null;
  const nextLesson = courseLessons[activeLessonIndex + 1] || null;

  const assets = useMemo(() => (lesson ? buildLesson(lesson) : null), [lesson]);
  const steps = assets?.steps || [];
  const rawStep = searchParams.get("step") ?? searchParams.get("note");
  const requestedStep = Number.parseInt(rawStep || "0", 10);
  const stepIndex = steps.length > 0 ? clamp(Number.isFinite(requestedStep) ? requestedStep : 0, 0, steps.length - 1) : 0;
  const activeStep = steps[stepIndex] || null;
  const isLastStep = steps.length > 0 && stepIndex === steps.length - 1;
  const previousHref = stepIndex > 0 ? lessonStepHref(id, stepIndex - 1) : previousLesson ? lessonStepHref(previousLesson.id, 0) : null;
  const nextHref = stepIndex < steps.length - 1
    ? lessonStepHref(id, stepIndex + 1)
    : nextLesson
      ? lessonStepHref(nextLesson.id, 0)
      : lesson
        ? `/learn/courses/${lesson.course_slug}`
        : "/learn";

  useEffect(() => {
    if (!ready || !id) return;
    let active = true;
    setLoading(true);
    setError(null);
    setCourse(null);
    setCompleted(false);
    setSelectedAnswer(null);
    learningApi
      .lesson(id, token)
      .then(async (data) => {
        if (!active) return;
        setLesson(data);
        try {
          const courseData = await learningApi.course(data.course_slug, token);
          if (active) setCourse(courseData);
        } catch {
          if (active) setCourse(null);
        }
      })
      .catch(() => active && setError("Could not load this lesson."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, id, token]);

  useEffect(() => {
    setSelectedAnswer(null);
  }, [stepIndex, id]);

  async function complete() {
    if (!token) {
      setGateOpen(true);
      return;
    }
    if (!lesson) return;
    setCompleting(true);
    try {
      await learningApi.completeLesson(lesson.id, token);
      setCompleted(true);
    } catch {
      setCompleted(false);
    } finally {
      setCompleting(false);
    }
  }

  if (loading || !ready) {
    return (
      <PlayerShell>
        <div className="flex flex-1 items-center justify-center">
          <p className="rounded-card border border-border bg-surface px-5 py-3 text-small font-semibold text-ink2 shadow-card">
            Loading lesson…
          </p>
        </div>
      </PlayerShell>
    );
  }

  if (error || !lesson) {
    return (
      <PlayerShell>
        <div className="mx-auto flex max-w-xl flex-1 items-center justify-center px-5">
          <div className="rounded-card border border-amber/30 bg-amberSoft/60 p-6 text-center">
            <p className="text-small font-semibold text-ink">{error || "Lesson not found."}</p>
            <Link className="mt-4 inline-flex min-h-10 items-center rounded-pill bg-primary px-4 text-small font-semibold text-white" href="/learn">
              Back to learning
            </Link>
          </div>
        </div>
      </PlayerShell>
    );
  }

  if (lesson.locked) {
    return (
      <PlayerShell>
        <div className="mx-auto flex max-w-2xl flex-1 items-center justify-center px-5">
          <div className="rounded-panel border border-border bg-surface p-7 text-center shadow-soft">
            <p className="inline-flex items-center gap-1.5 rounded-pill bg-gold/15 px-3 py-1 text-caption uppercase text-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> Premium lesson
            </p>
            <h1 className="mt-3 text-title text-ink">{lesson.title}</h1>
            <p className="mt-3 text-small text-ink2">This lesson is part of premium learning. Safety-critical basics always stay free.</p>
            <button
              type="button"
              onClick={() => setGateOpen(true)}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-pill bg-primary px-5 text-small font-semibold text-white hover:bg-primaryStrong"
            >
              See Premium
            </button>
          </div>
          <PremiumGate open={gateOpen} onClose={() => setGateOpen(false)} />
        </div>
      </PlayerShell>
    );
  }

  return (
    <PlayerShell>
      <PlayerHeader
        courseSlug={lesson.course_slug}
        courseTitle={lesson.course_title}
        nextHref={nextHref}
        onOpenOutline={() => setOutlineOpen(true)}
        previousHref={previousHref}
        step={stepIndex + 1}
        totalSteps={steps.length}
        xp={lesson.xp_reward}
      />

      {activeStep?.kind === "exercise" ? (
        <ExerciseScreen
          actions={assets?.actions || []}
          completed={completed}
          completing={completing}
          decisionCheck={assets?.decisionCheck || null}
          isAuthenticated={isAuthenticated}
          isLastStep={isLastStep}
          lesson={lesson}
          nextHref={nextHref}
          onComplete={complete}
          selectedAnswer={selectedAnswer}
          setSelectedAnswer={setSelectedAnswer}
          step={activeStep}
          worked={assets?.worked || null}
        />
      ) : (
        <SlideScreen
          completed={completed}
          completing={completing}
          isAuthenticated={isAuthenticated}
          isLastStep={isLastStep}
          lesson={lesson}
          nextHref={nextHref}
          onComplete={complete}
          onToggleSidePanel={() => setSidePanelOpen((value) => !value)}
          sidePanelOpen={sidePanelOpen}
          step={activeStep as SlideStep}
          stepIndex={stepIndex}
          steps={steps}
        />
      )}

      <CourseOutlineOverlay
        activeLessonIndex={activeLessonIndex}
        currentLessonId={lesson.id}
        lessons={courseLessons.length > 0 ? courseLessons : [lesson]}
        onClose={() => setOutlineOpen(false)}
        open={outlineOpen}
        title={lesson.course_title}
      />
      <PremiumGate open={gateOpen} onClose={() => setGateOpen(false)} />
    </PlayerShell>
  );
}

// ---- Chrome ----------------------------------------------------------------

function PlayerShell({ children }: { children: ReactNode }) {
  return <div className="flex h-[100dvh] flex-col overflow-hidden bg-page text-ink">{children}</div>;
}

function PlayerHeader({
  courseSlug,
  courseTitle,
  nextHref,
  onOpenOutline,
  previousHref,
  step,
  totalSteps,
  xp
}: {
  courseSlug: string;
  courseTitle: string;
  nextHref: string;
  onOpenOutline: () => void;
  previousHref: string | null;
  step: number;
  totalSteps: number;
  xp: number;
}) {
  return (
    <header className="flex-none border-b border-border bg-surface/95 backdrop-blur">
      <div className="grid min-h-[48px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-3">
        <div className="flex min-w-0 items-center gap-2">
          <Link className="inline-flex min-w-0 items-center gap-2 text-small font-semibold text-ink hover:text-primary" href={`/learn/courses/${courseSlug}`}>
            <ArrowLeft className="h-4 w-4 flex-none" aria-hidden />
            <span className="truncate">{courseTitle}</span>
          </Link>
        </div>
        <div className="inline-flex items-center overflow-hidden rounded-[5px] border border-borderStrong bg-surface text-small font-semibold text-ink">
          <StepNavButton disabled={!previousHref} href={previousHref || "#"} label="Previous step" side="left" />
          <button className="flex h-9 items-center gap-2 border-x border-borderStrong px-4 hover:bg-surfaceSubtle" onClick={onOpenOutline} type="button">
            <Menu className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Course outline</span>
          </button>
          <StepNavButton disabled={false} href={nextHref} label="Next step" side="right" />
        </div>
        <div className="flex items-center justify-end gap-3 text-caption text-ink2">
          <span className="hidden sm:inline">Step {step}/{totalSteps}</span>
          <span className="inline-flex items-center gap-1 rounded-pill bg-greenSoft px-2.5 py-1 text-primary">{xp} XP</span>
        </div>
      </div>
    </header>
  );
}

function StepNavButton({ disabled, href, label, side }: { disabled: boolean; href: string; label: string; side: "left" | "right" }) {
  const icon = side === "left" ? <ChevronLeft className="h-4 w-4" aria-hidden /> : <ChevronRight className="h-4 w-4" aria-hidden />;
  return (
    <Link
      aria-label={label}
      className={cx("flex h-9 w-10 items-center justify-center", disabled ? "pointer-events-none opacity-40" : "hover:bg-surfaceSubtle")}
      href={href}
    >
      {icon}
    </Link>
  );
}

// ---- Slide screen ----------------------------------------------------------

function SlideScreen({
  completed,
  completing,
  isAuthenticated,
  isLastStep,
  lesson,
  nextHref,
  onComplete,
  onToggleSidePanel,
  sidePanelOpen,
  step,
  stepIndex,
  steps
}: {
  completed: boolean;
  completing: boolean;
  isAuthenticated: boolean;
  isLastStep: boolean;
  lesson: LessonDetail;
  nextHref: string;
  onComplete: () => void;
  onToggleSidePanel: () => void;
  sidePanelOpen: boolean;
  step: SlideStep;
  stepIndex: number;
  steps: PlayerStep[];
}) {
  const tone = SLIDE_TONE[step.variant];
  const Icon = SLIDE_ICON[step.variant];
  const gridClass = sidePanelOpen ? "lg:grid-cols-[300px_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)]";
  return (
    <main className="min-h-0 flex-1 overflow-hidden">
      <div className={cx("grid h-full w-full max-w-none gap-10 px-10 py-4 xl:gap-16 xl:px-16 2xl:gap-20 2xl:px-20", gridClass)}>
        {sidePanelOpen ? <LessonMapPanel lesson={lesson} stepIndex={stepIndex} steps={steps} /> : null}

        <section className="flex min-h-0 min-w-0 flex-col">
          <div className="min-h-0 flex-1 overflow-hidden rounded-[7px] border border-border bg-surface shadow-[0_10px_28px_rgba(11,18,32,0.09)]">
            <div className={cx("relative flex h-full min-h-0 flex-col overflow-hidden rounded-[7px] p-7 sm:p-10 lg:p-12", tone.wrap)}>
              <SlidePattern />
              <div className="relative z-10 min-h-0 flex-1 overflow-hidden">
                <div className="flex items-center gap-2 text-caption uppercase text-ink3">
                  <Icon className={cx("h-4 w-4", tone.badge)} aria-hidden />
                  {step.eyebrow}
                </div>
                {step.title ? (
                  <>
                    <h1 className="mt-4 max-w-[900px] text-[30px] font-semibold leading-[1.1] text-ink sm:text-[42px]">{step.title}</h1>
                    {step.text ? <p className="mt-6 line-clamp-6 max-w-[820px] text-[20px] font-normal leading-9 text-ink2">{step.text}</p> : null}
                  </>
                ) : step.text ? (
                  <p className="mt-4 line-clamp-7 max-w-[880px] text-[24px] font-medium leading-10 text-ink sm:text-[28px] sm:leading-[1.55]">{step.text}</p>
                ) : null}
                {step.variant === "worked" && step.worked ? <WorkedExampleCard worked={step.worked} /> : null}
                {step.variant === "checklist" && step.items.length ? <ChecklistList items={step.items} /> : null}
                {step.variant === "premium" && step.items.length ? <PremiumList items={step.items} /> : null}
              </div>
              <div className="relative z-10 mt-6 flex flex-none items-center justify-between gap-4 border-t border-border pt-4">
                <div className="opacity-35 grayscale">
                  <BrandLockup fixedLight markSize={28} textClassName="text-[22px]" />
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-caption uppercase text-ink3">Learning slide</p>
                  <p className="text-small font-semibold text-ink">{lesson.course_title}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-none items-center justify-between gap-3">
            <button
              className="hidden min-h-9 items-center justify-center rounded-[5px] border border-borderStrong bg-surface px-3 text-caption font-semibold text-ink transition hover:bg-surfaceSubtle lg:inline-flex"
              onClick={onToggleSidePanel}
              type="button"
            >
              {sidePanelOpen ? "Hide lesson map" : "Show lesson map"}
            </button>
            <div className="ml-auto flex items-center gap-2">
              {isLastStep ? (
                <>
                  <CompleteButton
                    completed={completed}
                    completing={completing}
                    disabled={false}
                    isAuthenticated={isAuthenticated}
                    lesson={lesson}
                    onComplete={onComplete}
                  />
                  {completed ? (
                    <Link className="inline-flex min-h-10 items-center gap-1.5 rounded-[5px] border border-borderStrong bg-surface px-4 text-small font-semibold text-ink hover:bg-surfaceSubtle" href={nextHref}>
                      Next <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  ) : null}
                </>
              ) : (
                <Link className="inline-flex min-h-10 items-center gap-1.5 rounded-[5px] bg-primary px-5 text-small font-semibold text-white transition hover:bg-primaryStrong" href={nextHref}>
                  Got it <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function WorkedExampleCard({ worked }: { worked: WorkedExample }) {
  return (
    <div className="mt-7 max-w-[720px] rounded-[6px] border border-border bg-surface p-5 shadow-[0_8px_20px_rgba(11,18,32,0.06)]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-caption uppercase text-ink3">{worked.title}</p>
        {worked.amount ? <p className="text-heading font-semibold text-primary">{worked.amount}</p> : null}
      </div>
      {worked.text ? <p className="mt-2 text-small leading-6 text-ink2">{worked.text}</p> : null}
      {worked.steps.length ? (
        <ol className="mt-4 flex flex-col gap-2.5">
          {worked.steps.map((item, index) => (
            <li className="flex gap-3 text-small text-ink" key={item}>
              <span className="flex h-6 w-6 flex-none items-center justify-center rounded-[5px] bg-greenSoft text-caption font-semibold text-primary">{index + 1}</span>
              <span className="pt-0.5">{item}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {worked.result ? (
        <div className="mt-4 rounded-[5px] border border-border bg-surfaceSubtle p-3">
          <p className="text-caption uppercase text-ink3">Educational estimate</p>
          <p className="mt-1 text-small font-semibold text-ink">{worked.result}</p>
        </div>
      ) : null}
      {worked.assumptions.length ? (
        <div className="mt-3">
          <p className="text-caption uppercase text-ink3">Assumptions</p>
          <ul className="mt-1.5 flex flex-col gap-1">
            {worked.assumptions.map((item) => (
              <li className="flex gap-2 text-small text-ink2" key={item}>
                <span className="text-ink3">•</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <p className="mt-4 text-caption leading-5 text-ink3">Educational estimate from published inputs — verify current terms with the provider. Not a promise of returns.</p>
    </div>
  );
}

function ChecklistList({ items }: { items: string[] }) {
  return (
    <ul className="mt-7 flex max-w-[720px] flex-col gap-2.5">
      {items.map((item) => (
        <li className="flex items-start gap-3 rounded-[6px] border border-border bg-surface p-3.5 shadow-[0_8px_20px_rgba(11,18,32,0.05)]" key={item}>
          <ClipboardCheck className="mt-0.5 h-5 w-5 flex-none text-primary" aria-hidden />
          <span className="text-body leading-6 text-ink">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function PremiumList({ items }: { items: string[] }) {
  return (
    <ul className="mt-7 flex max-w-[720px] flex-col gap-2">
      {items.map((item) => (
        <li className="flex items-start gap-3 rounded-[6px] border border-gold/30 bg-gold/[0.06] p-3.5" key={item}>
          <Sparkles className="mt-0.5 h-4 w-4 flex-none text-gold" aria-hidden />
          <span className="text-small leading-6 text-ink">{item}</span>
        </li>
      ))}
    </ul>
  );
}

// ---- Exercise screen (the honest decision canvas) --------------------------

function ExerciseScreen({
  actions,
  completed,
  completing,
  decisionCheck,
  isAuthenticated,
  isLastStep,
  lesson,
  nextHref,
  onComplete,
  selectedAnswer,
  setSelectedAnswer,
  step,
  worked
}: {
  actions: ActionCta[];
  completed: boolean;
  completing: boolean;
  decisionCheck: { title: string; items: string[] } | null;
  isAuthenticated: boolean;
  isLastStep: boolean;
  lesson: LessonDetail;
  nextHref: string;
  onComplete: () => void;
  selectedAnswer: string | null;
  setSelectedAnswer: (value: string | null) => void;
  step: ExerciseStep;
  worked: WorkedExample | null;
}) {
  const quiz = step.quiz;
  const answered = selectedAnswer != null;
  const isCorrect = answered && selectedAnswer === quiz.correctAnswer;
  const simCta = actions.find((item) => item.kind === "simulator");
  const proCta = actions.find((item) => item.kind === "professional");
  const canvasLinks: Array<{ label: string; href: string; Icon: ComponentType<{ className?: string }> }> = [
    { label: simCta?.label || "Run the simulator", href: simCta?.href || "/simulate", Icon: Calculator },
    ...(proCta ? [{ label: proCta.label, href: proCta.href || "/marketplace/brief", Icon: ShieldAlert }] : [])
  ];

  return (
    <main className="min-h-0 flex-1 overflow-hidden">
      <div className="h-full w-full max-w-none p-10 xl:p-12">
        <div className="grid h-full min-h-0 overflow-hidden rounded-[6px] border border-border bg-surface shadow-[0_10px_28px_rgba(11,18,32,0.09)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          {/* Left — the lesson's own practice question */}
          <section className="flex min-h-0 flex-col overflow-hidden border-b border-border p-6 sm:p-8 lg:border-b-0 lg:border-r">
            <div className="flex items-center gap-2 text-caption uppercase text-ink3">
              <ClipboardCheck className="h-4 w-4 text-primary" aria-hidden />
              Decision check
            </div>
            <h1 className="mt-3 text-heading text-ink">{step.title}</h1>
            <p className="mt-4 text-body font-medium leading-7 text-ink">{quiz.question}</p>
            <div className="mt-5 flex flex-col gap-2.5">
              {quiz.options.map((option, index) => {
                const active = selectedAnswer === option;
                const correct = answered && option === quiz.correctAnswer;
                const wrongPick = answered && active && !correct;
                return (
                  <button
                    className={cx(
                      "flex items-start gap-3 rounded-[5px] border p-3.5 text-left text-small font-medium transition",
                      correct
                        ? "border-primary bg-greenSoft text-ink"
                        : wrongPick
                          ? "border-danger bg-dangerSoft text-ink"
                          : active
                            ? "border-primary bg-greenSoft/60 text-ink"
                            : "border-border bg-surface text-ink hover:border-borderStrong"
                    )}
                    key={option}
                    onClick={() => setSelectedAnswer(option)}
                    type="button"
                  >
                    <span className={cx("flex h-6 w-6 flex-none items-center justify-center rounded-[5px] text-caption font-semibold", correct ? "bg-primary text-white" : "bg-surfaceSubtle text-ink2")}>
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="pt-0.5">{option}</span>
                    {correct ? <CheckCircle2 className="ml-auto h-5 w-5 flex-none text-primary" aria-hidden /> : null}
                  </button>
                );
              })}
            </div>
            {answered ? (
              <div className={cx("mt-5 rounded-[5px] border p-4 text-small leading-6", isCorrect ? "border-primary/40 bg-greenSoft text-ink" : "border-warning/40 bg-amberSoft text-ink")}>
                <p className="font-semibold">{isCorrect ? "Good decision logic." : "Not quite — slow down before money moves."}</p>
                {quiz.explanation ? <p className="mt-1 text-ink2">{quiz.explanation}</p> : null}
              </div>
            ) : (
              <p className="mt-5 text-small text-ink3">Pick the answer that reflects a careful money decision. There is no penalty for trying.</p>
            )}
          </section>

          {/* Right — a real money-decision canvas, not a code editor */}
          <section className="flex min-h-0 flex-col overflow-hidden bg-surfaceInk p-6 text-white sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <p className="text-caption uppercase text-white/55">Decision canvas</p>
              <span className="rounded-[5px] border border-white/15 px-2.5 py-1 text-caption text-white/70">KES · educational</span>
            </div>

            {worked ? <CanvasWorked worked={worked} /> : decisionCheck ? <CanvasChecklist check={decisionCheck} /> : <CanvasDefault />}

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {canvasLinks.map(({ label, href, Icon }) => (
                <Link
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[5px] border border-white/20 px-4 text-small font-semibold text-white transition hover:bg-white/10"
                  href={href}
                  key={label}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {label}
                </Link>
              ))}
            </div>

            <div className="mt-auto pt-6">
              {isLastStep ? (
                <button
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[5px] bg-primary px-4 py-3 text-small font-semibold text-white transition hover:bg-primaryStrong disabled:opacity-60"
                  disabled={!answered || completing || completed}
                  onClick={onComplete}
                  type="button"
                >
                  {completed ? <CheckCircle2 className="h-4 w-4" aria-hidden /> : null}
                  {completed ? `Completed +${lesson.xp_reward} XP` : completing ? "Saving…" : isAuthenticated ? "Mark lesson complete" : "Sign in to save progress"}
                </button>
              ) : (
                <Link
                  aria-disabled={!answered}
                  className={cx("inline-flex w-full items-center justify-center gap-2 rounded-[5px] bg-primary px-4 py-3 text-small font-semibold text-white transition hover:bg-primaryStrong", !answered && "pointer-events-none opacity-60")}
                  href={nextHref}
                >
                  Continue <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
              <p className="mt-2.5 text-center text-caption leading-5 text-white/55">Educational estimate — not advice. PesaRoute never holds or moves your money.</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function CanvasWorked({ worked }: { worked: WorkedExample }) {
  return (
    <div className="mt-5 rounded-[6px] border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-caption uppercase text-white/55">{worked.title}</p>
        {worked.amount ? <p className="text-subhead font-semibold text-accent">{worked.amount}</p> : null}
      </div>
      {worked.steps.length ? (
        <ol className="mt-3 flex flex-col gap-2">
          {worked.steps.map((item, index) => (
            <li className="flex gap-3 text-small text-white/85" key={item}>
              <span className="flex h-5 w-5 flex-none items-center justify-center rounded-[5px] bg-white/10 text-[11px] font-semibold text-accent">{index + 1}</span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      ) : worked.text ? (
        <p className="mt-2 text-small leading-6 text-white/75">{worked.text}</p>
      ) : null}
      {worked.result ? (
        <div className="mt-3 rounded-[5px] bg-white/[0.06] p-3">
          <p className="text-caption uppercase text-white/50">Estimate</p>
          <p className="mt-1 text-small font-semibold text-white">{worked.result}</p>
        </div>
      ) : null}
    </div>
  );
}

function CanvasChecklist({ check }: { check: { title: string; items: string[] } }) {
  return (
    <div className="mt-5">
      <p className="text-caption uppercase text-white/55">{check.title}</p>
      <ul className="mt-3 flex flex-col gap-2.5">
        {check.items.map((item) => (
          <li className="flex items-start gap-3 rounded-[5px] bg-white/[0.04] p-3 text-small leading-6 text-white/85" key={item}>
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CanvasDefault() {
  const items = [
    "Name the goal and when the money may be needed.",
    "Check fees, tax questions, and withdrawal timing.",
    "Verify the provider or professional independently.",
    "Write your reason — a range is fine, exact is optional."
  ];
  return (
    <div className="mt-5 rounded-[6px] border border-white/10 bg-white/[0.04] p-4">
      <p className="text-caption uppercase text-white/55">Before money moves</p>
      <ul className="mt-3 flex flex-col gap-2 text-small leading-6 text-white/85">
        {items.map((item) => (
          <li className="flex items-start gap-3" key={item}>
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---- Lesson map + outline --------------------------------------------------

function LessonMapPanel({ lesson, stepIndex, steps }: { lesson: LessonDetail; stepIndex: number; steps: PlayerStep[] }) {
  const visibleCount = 5;
  const start = clamp(stepIndex - 2, 0, Math.max(0, steps.length - visibleCount));
  const visibleSteps = steps.slice(start, start + visibleCount);
  return (
    <aside className="hidden min-h-0 lg:block">
      <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[7px] border border-border bg-surfaceInk p-4 text-white shadow-[0_10px_28px_rgba(11,18,32,0.09)]">
        <div className="flex flex-none items-center justify-between gap-3">
          <p className="text-caption uppercase text-white/55">Lesson map</p>
          <span className="rounded-[5px] bg-white/10 px-2 py-1 text-caption text-white/75">{stepIndex + 1}/{steps.length}</span>
        </div>
        <h2 className="mt-4 flex-none text-subhead font-semibold leading-snug">{lesson.track_title}</h2>
        <p className="mt-1.5 flex-none text-small leading-6 text-white/70">{lesson.summary}</p>
        <div className="mt-4 h-1.5 flex-none overflow-hidden rounded-pill bg-white/10">
          <div className="h-full rounded-pill bg-accent" style={{ width: `${Math.round(((stepIndex + 1) / Math.max(steps.length, 1)) * 100)}%` }} />
        </div>
        <div className="mt-4 flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden">
          {visibleSteps.map((item, offset) => {
            const index = start + offset;
            const active = index === stepIndex;
            const label = item.title;
            const sub = item.kind === "exercise" ? item.quiz.question : item.text;
            return (
              <Link
                className={cx("block flex-none rounded-[6px] border p-3 text-small leading-5 transition", active ? "border-accent bg-white/10" : "border-white/10 bg-white/[0.03] hover:border-white/25")}
                href={lessonStepHref(lesson.id, index)}
                key={`${item.kind}-${index}`}
              >
                <span className="flex items-center gap-2 font-semibold text-white">
                  {item.kind === "exercise" ? <ClipboardCheck className="h-3.5 w-3.5 flex-none text-accent" aria-hidden /> : null}
                  <span className="truncate">{index + 1}. {label}</span>
                </span>
                {sub ? <span className="mt-1 line-clamp-2 block text-white/65">{sub}</span> : null}
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

function CourseOutlineOverlay({
  activeLessonIndex,
  currentLessonId,
  lessons,
  onClose,
  open,
  title
}: {
  activeLessonIndex: number;
  currentLessonId: number;
  lessons: LessonSummary[];
  onClose: () => void;
  open: boolean;
  title: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-surfaceInk/55 px-4 py-8 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="mx-auto flex max-h-[86vh] max-w-3xl flex-col overflow-hidden rounded-[6px] border border-border bg-surface shadow-soft">
        <div className="flex flex-none items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <p className="text-caption uppercase text-ink3">Course outline</p>
            <h2 className="mt-1 text-heading text-ink">{title}</h2>
          </div>
          <button className="flex h-9 w-9 items-center justify-center rounded-[5px] border border-borderStrong text-ink hover:bg-surfaceSubtle" onClick={onClose} type="button" aria-label="Close outline">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto p-5">
          <div className="divide-y divide-border rounded-[6px] border border-border">
            {lessons.map((item, index) => {
              const active = item.id === currentLessonId;
              const done = index < activeLessonIndex;
              return (
                <Link
                  className={cx("grid gap-3 p-4 text-small transition sm:grid-cols-[36px_1fr_auto] sm:items-center", active ? "bg-greenSoft/50" : "hover:bg-surfaceSubtle")}
                  href={lessonStepHref(item.id, 0)}
                  key={item.id}
                  onClick={onClose}
                >
                    <span className={cx("flex h-8 w-8 items-center justify-center rounded-[5px] text-caption font-semibold", active ? "bg-primary text-white" : done ? "bg-greenSoft text-primary" : "bg-surfaceSubtle text-ink2")}>
                    {done ? <CheckCircle2 className="h-4 w-4" aria-hidden /> : index + 1}
                  </span>
                  <span>
                    <span className="block font-semibold text-ink">{item.title}</span>
                    <span className="mt-1 block text-ink3">{item.summary}</span>
                  </span>
                  <span className="text-caption font-semibold text-ink3">{active ? "Current" : done ? "Done" : `${item.xp_reward} XP`}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- Shared bits -----------------------------------------------------------

function CompleteButton({
  completed,
  completing,
  disabled,
  isAuthenticated,
  lesson,
  onComplete
}: {
  completed: boolean;
  completing: boolean;
  disabled: boolean;
  isAuthenticated: boolean;
  lesson: LessonDetail;
  onComplete: () => void;
}) {
  if (completed) {
    return (
      <span className="inline-flex min-h-10 items-center gap-2 rounded-[5px] bg-greenSoft px-4 text-small font-semibold text-primary">
        <CheckCircle2 className="h-4 w-4" aria-hidden /> Completed +{lesson.xp_reward} XP
      </span>
    );
  }
  return (
    <button
      className="inline-flex min-h-10 items-center gap-2 rounded-[5px] bg-primary px-5 text-small font-semibold text-white transition hover:bg-primaryStrong disabled:opacity-60"
      disabled={disabled || completing}
      onClick={onComplete}
      type="button"
    >
      {completing ? "Saving…" : isAuthenticated ? "Mark lesson complete" : "Sign in to save"}
    </button>
  );
}

// Presentation art: soft Kenya Green rings + a faint PesaRoute watermark, so
// slides read as branded decks rather than plain cards. Tokenised, aria-hidden.
function SlidePattern() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -right-24 -top-24 h-[360px] w-[360px] rounded-full border border-accent/18" />
      <div className="absolute -right-8 top-8 h-[250px] w-[250px] rounded-full border border-accent/12" />
      <div className="absolute bottom-12 right-14 h-32 w-32 rounded-full border border-accent/20" />
      <div className="absolute bottom-4 right-28 h-20 w-20 rounded-full border border-accent/25" />
      <div className="absolute bottom-[118px] right-4 h-px w-[360px] rotate-[-18deg] bg-accent/10" />
      <div className="absolute bottom-[92px] right-0 h-px w-[410px] rotate-[-18deg] bg-accent/10" />
      <div className="absolute bottom-[66px] right-0 h-px w-[460px] rotate-[-18deg] bg-accent/10" />
      <span className="absolute bottom-6 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[72px] font-semibold leading-none tracking-normal text-ink/[0.045] sm:text-[108px]">
        PesaRoute
      </span>
    </div>
  );
}

// ---- Data → player steps ---------------------------------------------------

function buildLesson(lesson: LessonDetail): LessonAssets {
  const blocks = lesson.structured_content || [];
  const steps: PlayerStep[] = [];
  const actions: ActionCta[] = [];
  let worked: WorkedExample | null = null;
  let decisionCheck: { title: string; items: string[] } | null = null;
  let sectionTitle = lesson.title;
  let firstSlide = true;

  const pushSlide = (slide: Omit<SlideStep, "kind">) => {
    steps.push({ kind: "slide", ...slide });
    firstSlide = false;
  };
  const makeSlide = (variant: SlideVariant, eyebrow: string, title: string, text = "", items: string[] = [], workedRef: WorkedExample | null = null): Omit<SlideStep, "kind"> => ({
    variant,
    eyebrow,
    title,
    text,
    items,
    worked: workedRef
  });

  for (const block of blocks) {
    switch (block.type) {
      case "heading": {
        const heading = clean(block.text);
        if (heading && !sameText(heading, lesson.title)) sectionTitle = heading;
        break;
      }
      case "hook": {
        const text = clean(block.text);
        if (text) pushSlide(makeSlide("hook", lesson.track_title, lesson.title, text));
        break;
      }
      case "paragraph": {
        const text = clean(block.text);
        if (!text || sameText(text, lesson.title)) break;
        if (firstSlide) {
          pushSlide(makeSlide("hook", lesson.track_title, lesson.title, text));
        } else {
          // Untitled teaching slide (kicker = section context) so consecutive
          // prose slides don't repeat the lesson title as an H1.
          pushSlide(makeSlide("teaching", sectionTitle, "", text));
        }
        break;
      }
      case "key_concept":
      case "definition": {
        const title = clean(block.title) || clean(block.term) || "Key concept";
        const text = clean(block.text);
        if (text) pushSlide(makeSlide("concept", "Key concept", title, text));
        break;
      }
      case "scenario": {
        const text = clean(block.text);
        if (text) pushSlide(makeSlide("scenario", "Kenyan scenario", clean(block.title) || "Kenyan scenario", text));
        break;
      }
      case "worked_example": {
        const example: WorkedExample = {
          title: clean(block.title) || "Worked example",
          amount: clean(block.amount),
          text: clean(block.text),
          steps: (block.steps || []).map(clean).filter(Boolean),
          result: clean(block.result),
          assumptions: (block.assumptions || []).map(clean).filter(Boolean)
        };
        if (!worked) worked = example;
        pushSlide(makeSlide("worked", "Worked example", example.title, "", [], example));
        break;
      }
      case "caution": {
        const text = clean(block.text);
        if (text) pushSlide(makeSlide("caution", "What can go wrong", clean(block.title) || "What can go wrong", text));
        break;
      }
      case "checklist":
      case "decision_check": {
        const items = (block.items || []).map(clean).filter(Boolean);
        if (!items.length) break;
        const title = clean(block.title) || "Decision checklist";
        if (!decisionCheck || block.type === "decision_check") decisionCheck = { title, items };
        pushSlide(makeSlide("checklist", "Before money moves", title, "", items));
        break;
      }
      case "quiz_prompt": {
        const quiz = normalizeQuiz(block);
        if (quiz) steps.push({ kind: "exercise", title: clean(block.title) || "Quick check", quiz });
        break;
      }
      case "simulator_cta":
        actions.push({ kind: "simulator", label: clean(block.cta_label) || "Run the simulator", href: clean(block.href) || "/simulate" });
        break;
      case "journal_prompt":
        actions.push({ kind: "journal", label: clean(block.cta_label) || "Save to journal" });
        break;
      case "professional_review_cta":
        actions.push({ kind: "professional", label: clean(block.cta_label) || "Request a review", href: clean(block.href) || "/marketplace/brief" });
        break;
      case "key_takeaway": {
        const text = clean(block.text);
        if (text) pushSlide(makeSlide("takeaway", "Key takeaway", "The one thing to remember", text));
        break;
      }
      case "premium_extension": {
        const items = (block.items || []).map(clean).filter(Boolean);
        const text = clean(block.text);
        if (text || items.length) pushSlide(makeSlide("premium", "Premium deep dive", clean(block.title) || "Premium deep dive", text, items));
        break;
      }
      default:
        break;
    }
  }

  // Fallback for old lessons / gated content with no structured blocks.
  if (!steps.some((item) => item.kind === "slide")) {
    const chunks = (lesson.body || lesson.summary || "")
      .split(/\n{2,}/)
      .map(clean)
      .filter((text) => text && !sameText(text, lesson.title))
      .slice(0, 8);
    if (chunks.length) {
      chunks.forEach((text, index) => pushSlide(makeSlide(index === 0 ? "hook" : "teaching", index === 0 ? lesson.track_title : lesson.course_title, index === 0 ? lesson.title : `Part ${index + 1}`, text)));
    } else {
      pushSlide(makeSlide("hook", lesson.track_title, lesson.title, clean(lesson.summary)));
    }
  }

  // Always end with a practice checkpoint so learning XP has a decision moment.
  if (!steps.some((item) => item.kind === "exercise")) {
    steps.push({ kind: "exercise", title: "Decision check", quiz: fallbackQuiz(lesson, decisionCheck) });
  }

  return { steps, worked, decisionCheck, actions };
}

function normalizeQuiz(block: StructuredBlock): Quiz | null {
  const question = clean(block.question) || clean(block.text) || clean(block.title);
  let options = Array.from(new Set((block.options || []).map(clean).filter(Boolean)));
  const correctAnswer = clean(block.correct_answer) || options[0] || "";
  if (!question || options.length < 2) return null;
  if (correctAnswer && !options.includes(correctAnswer)) options = [correctAnswer, ...options];
  return { question, options, correctAnswer, explanation: clean(block.explanation) };
}

function fallbackQuiz(lesson: LessonDetail, decisionCheck: { title: string; items: string[] } | null): Quiz {
  const correct = decisionCheck?.items?.[0] || "Pause, verify the provider and fees, and write your reason before money moves";
  return {
    question: `Before acting on "${lesson.title}", what is the careful next step?`,
    options: [
      correct,
      "Move the money now so you don't miss out",
      "Skip verification and confirm the details later",
      "Copy whatever a louder voice online is doing"
    ],
    correctAnswer: correct,
    explanation: clean(lesson.summary) || "Slow down, verify the route, and record the reason before any money moves."
  };
}

// ---- Utils -----------------------------------------------------------------

function lessonStepHref(lessonId: number | string, step: number) {
  return `/learn/lessons/${lessonId}?step=${step}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function sameText(a?: string, b?: string) {
  return normalize(a) === normalize(b);
}

function normalize(text?: string) {
  return (text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function clean(value?: string | null) {
  return (value || "").replace(/\s+/g, " ").trim();
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
