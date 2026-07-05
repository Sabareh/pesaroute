"use client";

import { Award, CheckCircle2, CircleHelp, Dumbbell, Home, LockKeyhole, Sparkles, Target, Zap } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { useAuth } from "../../../lib/auth";
import { learningApi, type PracticeSetDetail, type PracticeSubmitResult } from "../../../lib/learning";
import { PremiumGate, SignInModal } from "../../ui";

type Phase = "intro" | "playing" | "results";
type PracticeIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

export default function PracticePlayerPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const { token, ready, isAuthenticated } = useAuth();
  const [set, setSet] = useState<PracticeSetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<PracticeSubmitResult | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);

  useEffect(() => {
    if (!ready || !id) return;
    let active = true;
    setLoading(true);
    learningApi
      .practiceDetail(id, token)
      .then((data) => active && setSet(data))
      .catch(() => active && setError("Could not load this practice set."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, id, token]);

  const current = set?.questions[currentIndex] ?? null;
  const selected = current ? answers[String(current.id)] : undefined;
  const isLast = set ? currentIndex === set.questions.length - 1 : false;
  const progress = set && set.questions.length > 0 ? ((currentIndex + 1) / set.questions.length) * 100 : 0;
  const topic = set ? practiceTopic(set) : "Practice";

  const chooseAnswer = useCallback(
    (value: string) => {
      if (!current || submitting) return;
      setAnswers((prev) => ({ ...prev, [String(current.id)]: value }));
    },
    [current, submitting]
  );

  const submitAnswers = useCallback(
    async (nextAnswers: Record<string, string>) => {
      if (!set || submitting) return;
      if (!isAuthenticated || !token) {
        setSignInOpen(true);
        return;
      }
      setSubmitting(true);
      try {
        const data = await learningApi.submitPractice(set.id, nextAnswers, token);
        setResult(data);
        setPhase("results");
      } catch {
        setError("Could not submit your answers. Please try again.");
      } finally {
        setSubmitting(false);
      }
    },
    [isAuthenticated, set, submitting, token]
  );

  const checkAnswer = useCallback(() => {
    if (!current || !selected || submitting || !set) return;
    if (isLast) {
      void submitAnswers(answers);
    } else {
      setCurrentIndex((value) => Math.min(value + 1, set.questions.length - 1));
    }
  }, [answers, current, isLast, selected, set, submitAnswers, submitting]);

  useEffect(() => {
    if (phase !== "playing" || !current) return;
    const activeQuestion = current;
    function onKey(event: KeyboardEvent) {
      const targetElement = event.target as HTMLElement | null;
      const tagName = targetElement?.tagName;
      if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT") return;

      const numeric = Number(event.key);
      if (numeric >= 1 && numeric <= activeQuestion.options.length) {
        chooseAnswer(activeQuestion.options[numeric - 1]);
      } else if (event.key === "Enter") {
        checkAnswer();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [checkAnswer, chooseAnswer, current, phase]);

  function startPractice() {
    setAnswers({});
    setResult(null);
    setCurrentIndex(0);
    setPhase("playing");
  }

  if (loading || !ready) {
    return (
      <StandalonePage>
        <CenteredStatus>Loading practice...</CenteredStatus>
      </StandalonePage>
    );
  }

  if (error || !set) {
    return (
      <StandalonePage>
        <CenteredStatus tone="danger">{error || "Not found."}</CenteredStatus>
      </StandalonePage>
    );
  }

  if (set.locked) {
    return (
      <StandalonePage>
        <PracticeIntro
          set={set}
          topic={topic}
          title="Unlock this practice round"
          description="This practice set is part of premium learning. Premium practice is still educational and does not involve money movement or financial account linking."
          primaryLabel="See Premium"
          onPrimary={() => setGateOpen(true)}
          locked
        />
        <PremiumGate open={gateOpen} onClose={() => setGateOpen(false)} />
      </StandalonePage>
    );
  }

  if (phase === "playing" && current) {
    return (
      <PracticeQuestionScreen
        currentIndex={currentIndex}
        isAuthenticated={isAuthenticated}
        isLast={isLast}
        onBack={() => setCurrentIndex((value) => Math.max(0, value - 1))}
        onCheck={checkAnswer}
        onChoose={chooseAnswer}
        progress={progress}
        question={current}
        questionCount={set.questions.length}
        selected={selected}
        setTitle={set.title}
        submitting={submitting}
      />
    );
  }

  if (phase === "results" && result) {
    return <PracticeResults set={set} result={result} onRestart={startPractice} />;
  }

  return (
    <StandalonePage>
      <PracticeIntro
        set={set}
        topic={topic}
        title="Skill up through Practice"
        description="Sharpen your money-decision skills with bite-sized Kenyan scenarios. Build your streak, earn XP, and learn what to check before any money moves."
        primaryLabel="Start Practice"
        onPrimary={startPractice}
      />
      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
    </StandalonePage>
  );
}

function StandalonePage({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-textPrimary">
      <StandaloneHeader />
      {children}
    </div>
  );
}

function StandaloneHeader() {
  return (
    <header className="flex h-16 items-center px-5">
      <Link href="/learn/practice" aria-label="PesaRoute practice" className="inline-flex items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/pesaroute-logo.png?v=4" alt="PesaRoute" className="h-8 w-auto" />
      </Link>
    </header>
  );
}

function PracticeIntro({
  description,
  locked,
  onPrimary,
  primaryLabel,
  set,
  title,
  topic
}: {
  description: string;
  locked?: boolean;
  onPrimary: () => void;
  primaryLabel: string;
  set: PracticeSetDetail;
  title: string;
  topic: string;
}) {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-5 py-10">
      <div className="w-full max-w-4xl text-center">
        <PracticeTargetArt locked={locked} />
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-textTertiary">{topic}</p>
        <h1 className="mt-2 text-3xl font-semibold leading-tight text-textPrimary">{title}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-textSecondary">{description}</p>

        <section className="mx-auto mt-8 grid max-w-3xl gap-0 overflow-hidden rounded-lg border border-border bg-surface shadow-card sm:grid-cols-3">
          <IntroFeature icon={Target} title="Targeted practice" body="Focus on the checks that matter before choosing a product." />
          <IntroFeature icon={Zap} title="Quick sessions" body={`${set.question_count} questions that fit into a short review break.`} />
          <IntroFeature icon={Award} title="Track progress" body={`Complete the round to earn ${set.xp_reward} XP.`} />
        </section>

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Link href="/learn/practice" className="inline-flex min-h-10 items-center justify-center rounded-[4px] bg-surfaceSubtle px-5 text-sm font-semibold text-textPrimary transition hover:bg-surfaceMuted">
            Later
          </Link>
          <button
            type="button"
            onClick={onPrimary}
            className="inline-flex min-h-10 items-center justify-center rounded-[4px] bg-accent px-5 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90"
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </main>
  );
}

function PracticeQuestionScreen({
  currentIndex,
  isAuthenticated,
  isLast,
  onBack,
  onCheck,
  onChoose,
  progress,
  question,
  questionCount,
  selected,
  setTitle,
  submitting
}: {
  currentIndex: number;
  isAuthenticated: boolean;
  isLast: boolean;
  onBack: () => void;
  onCheck: () => void;
  onChoose: (value: string) => void;
  progress: number;
  question: PracticeSetDetail["questions"][number];
  questionCount: number;
  selected?: string;
  setTitle: string;
  submitting: boolean;
}) {
  return (
    <div className="min-h-screen bg-background pb-28 text-textPrimary">
      <PracticePlayerHeader progress={progress} />
      <main className="mx-auto w-full max-w-3xl px-5 pt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-textTertiary">
          Question {currentIndex + 1} of {questionCount}
        </p>
        <h1 className="mt-5 text-base font-medium leading-7 text-textPrimary">{question.prompt}</h1>
        <p className="mt-2 text-sm text-textSecondary">{setTitle}</p>

        <div className="mt-7 space-y-2">
          {question.options.map((option, optionIndex) => {
            const active = selected === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onChoose(option)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-[6px] border px-4 py-3 text-left text-sm font-medium transition ${
                  active ? "border-primary bg-greenSoft text-textPrimary shadow-card" : "border-border bg-surface text-textPrimary hover:border-borderStrong"
                }`}
              >
                <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-[4px] border text-xs font-semibold ${active ? "border-primary bg-primary text-white" : "border-border text-textTertiary"}`}>
                  {optionIndex + 1}
                </span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 border-t border-border bg-surface px-5 py-4">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button type="button" onClick={onBack} disabled={currentIndex === 0} className="text-sm font-semibold text-textSecondary transition hover:text-textPrimary disabled:opacity-40">
              Back
            </button>
            <span className="hidden text-sm font-semibold text-info sm:inline">Keyboard Shortcuts List</span>
          </div>
          <button
            type="button"
            onClick={onCheck}
            disabled={!selected || submitting}
            className="inline-flex min-h-10 min-w-24 items-center justify-center rounded-[8px] bg-accent px-6 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLast ? (submitting ? "Submitting..." : isAuthenticated ? "Check" : "Sign in") : "Check"}
          </button>
        </div>
      </footer>
    </div>
  );
}

function PracticePlayerHeader({ progress }: { progress: number }) {
  return (
    <header className="grid min-h-16 grid-cols-1 items-center gap-4 px-5 py-4 sm:grid-cols-[180px_minmax(0,1fr)_180px]">
      <Link href="/learn/practice" aria-label="PesaRoute practice" className="inline-flex items-center justify-self-start">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/pesaroute-logo.png?v=4" alt="PesaRoute" className="h-8 w-auto" />
      </Link>
      <div className="flex w-full items-center gap-8 justify-self-center">
        <Link href="/learn/practice" aria-label="Practice home" className="flex h-8 w-8 flex-none items-center justify-center rounded-[4px] text-textPrimary hover:bg-surfaceSubtle">
          <Home className="h-4 w-4" aria-hidden />
        </Link>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surfaceMuted">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
        </div>
        <button type="button" aria-label="Practice help" className="flex h-8 w-8 flex-none items-center justify-center rounded-[4px] text-textPrimary hover:bg-surfaceSubtle">
          <CircleHelp className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="hidden sm:block" />
    </header>
  );
}

function PracticeResults({ result, set, onRestart }: { result: PracticeSubmitResult; set: PracticeSetDetail; onRestart: () => void }) {
  const resultMap = useMemo(() => new Map(result.results.map((item) => [item.question_id, item])), [result.results]);
  return (
    <StandalonePage>
      <main className="mx-auto w-full max-w-3xl px-5 py-10">
        <section className="rounded-lg border border-border bg-surface p-6 text-center shadow-card">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-textTertiary">Practice complete</p>
          <h1 className="mt-2 text-3xl font-semibold text-textPrimary">
            {result.correct_count}/{result.total_questions} correct
          </h1>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <ResultPill tone="green">Score {result.score}%</ResultPill>
            <ResultPill tone="gold">{result.xp_awarded > 0 ? `+${result.xp_awarded} XP` : "XP already earned"}</ResultPill>
            <ResultPill>Total XP {result.total_xp}</ResultPill>
          </div>
        </section>

        <div className="mt-5 space-y-3">
          {set.questions.map((question) => {
            const outcome = resultMap.get(question.id);
            return (
              <article key={question.id} className="rounded-lg border border-border bg-surface p-4 shadow-card">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full ${outcome?.correct ? "bg-accent text-surfaceInk" : "bg-dangerSoft text-danger"}`}>
                    {outcome?.correct ? <CheckCircle2 className="h-4 w-4" aria-hidden /> : <LockKeyhole className="h-4 w-4" aria-hidden />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-textPrimary">{question.prompt}</p>
                    <p className={`mt-2 text-sm font-semibold ${outcome?.correct ? "text-primary" : "text-danger"}`}>
                      {outcome?.correct ? "Correct" : `Correct answer: ${outcome?.correct_answer}`}
                    </p>
                    {outcome?.explanation ? <p className="mt-1 text-sm leading-6 text-textSecondary">{outcome.explanation}</p> : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/learn/practice" className="inline-flex min-h-10 items-center justify-center rounded-[4px] border border-border bg-surface px-5 text-sm font-semibold text-textPrimary transition hover:bg-surfaceSubtle">
            More practice
          </Link>
          <button type="button" onClick={onRestart} className="inline-flex min-h-10 items-center justify-center rounded-[4px] bg-accent px-5 text-sm font-semibold text-surfaceInk transition hover:bg-accent/90">
            Practice again
          </button>
          <Link href="/learn/my-activity" className="inline-flex min-h-10 items-center justify-center rounded-[4px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">
            View activity
          </Link>
        </div>
      </main>
    </StandalonePage>
  );
}

function IntroFeature({ body, icon: Icon, title }: { body: string; icon: PracticeIcon; title: string }) {
  return (
    <div className="border-border px-5 py-5 text-center sm:border-r sm:last:border-r-0">
      <Icon className="mx-auto h-5 w-5 text-surfaceInk" aria-hidden />
      <p className="mt-3 text-sm font-semibold text-textPrimary">{title}</p>
      <p className="mt-1 text-sm leading-5 text-textSecondary">{body}</p>
    </div>
  );
}

function PracticeTargetArt({ locked }: { locked?: boolean }) {
  return (
    <div className="relative mx-auto h-36 w-36" aria-hidden>
      <div className="absolute inset-6 rounded-full bg-primary/20 blur-xl" />
      <div className="absolute left-6 top-6 h-24 w-24 rounded-full bg-primary/20" />
      <div className="absolute left-9 top-9 h-18 w-18 rounded-full bg-accent/90" />
      <div className="absolute left-12 top-12 h-12 w-12 rounded-full bg-surface" />
      <div className="absolute left-14 top-14 h-8 w-8 rounded-full bg-info/80" />
      <div className="absolute left-[4.15rem] top-[4.15rem] h-3 w-3 rounded-full bg-violet" />
      <div className="absolute right-5 top-8 h-16 w-2 rotate-45 rounded-full bg-violet" />
      <div className="absolute right-2 top-3 h-5 w-7 rotate-45 rounded-[3px] bg-violet/80" />
      <div className="absolute bottom-8 left-5 flex h-10 w-10 items-center justify-center rounded-full bg-accent text-surfaceInk shadow-soft">
        {locked ? <LockKeyhole className="h-5 w-5" /> : <Dumbbell className="h-5 w-5" />}
      </div>
      <Sparkles className="absolute bottom-5 right-4 h-6 w-6 text-violet" />
      <Sparkles className="absolute left-1 top-7 h-4 w-4 text-accent" />
    </div>
  );
}

function ResultPill({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "green" | "gold" }) {
  const classes =
    tone === "green"
      ? "bg-greenSoft text-primary"
      : tone === "gold"
        ? "bg-gold text-surfaceInk"
        : "bg-surfaceSubtle text-textSecondary";
  return <span className={`inline-flex min-h-7 items-center rounded-[4px] px-3 text-xs font-semibold ${classes}`}>{children}</span>;
}

function CenteredStatus({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "danger" }) {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-5">
      <p className={`rounded-lg border px-4 py-3 text-sm ${tone === "danger" ? "border-danger/15 bg-danger/[0.06] text-danger" : "border-border bg-surface text-textSecondary"}`}>{children}</p>
    </main>
  );
}

function practiceTopic(set: PracticeSetDetail): string {
  const value = `${set.title} ${set.description} ${set.kind}`.toLowerCase();
  if (value.includes("scam") || value.includes("red flag")) return "Scam defense";
  if (value.includes("treasury") || value.includes("t-bill") || value.includes("bond")) return "Treasury";
  if (value.includes("sacco") || value.includes("chama")) return "SACCO/chama";
  if (value.includes("liquidity") || value.includes("withdraw")) return "Liquidity";
  if (value.includes("land")) return "Land";
  if (value.includes("mmf") || value.includes("money market")) return "MMF";
  return "General";
}
