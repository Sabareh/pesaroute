"use client";

import { Award, CheckCircle2, Home, LockKeyhole, Target, Zap } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { useAuth } from "../../../lib/auth";
import { BrandLogo } from "../../../components/BrandLogo";
import { learningApi, type PracticeSetDetail, type PracticeSubmitResult } from "../../../lib/learning";
import { LearningLoadError, PremiumGate, SignInModal } from "../../ui";

type Phase = "intro" | "playing" | "results";
type PracticeIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

export default function PracticePlayerPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const { token, ready, isAuthenticated } = useAuth();
  const [set, setSet] = useState<PracticeSetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<PracticeSubmitResult | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!ready || !id) return;
    let active = true;
    setLoading(true);
    setError(null);
    learningApi
      .practiceDetail(id, token)
      .then((data) => active && setSet(data))
      .catch(() => active && setError("Could not load this practice set."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, id, token, retryKey]);

  const current = set?.questions[currentIndex] ?? null;
  const selected = current ? answers[String(current.id)] : undefined;
  const isLast = set ? currentIndex === set.questions.length - 1 : false;
  const progress = set && set.questions.length > 0 ? (Object.keys(answers).length / set.questions.length) * 100 : 0;
  const topic = set ? practiceTopic(set) : "Practice";

  const chooseAnswer = useCallback(
    (value: string) => {
      if (!current || submitting) return;
      setAnswers((prev) => ({ ...prev, [String(current.id)]: value }));
    },
    [current, submitting]
  );

  const submitAnswers = useCallback(
    async (nextAnswers: Record<string, string>, authenticatedToken?: string) => {
      if (!set || submitting) return;
      const submissionToken = authenticatedToken || token;
      if (!submissionToken) {
        setSignInOpen(true);
        return;
      }
      setSubmitting(true);
      setActionError(null);
      try {
        const data = await learningApi.submitPractice(set.id, nextAnswers, submissionToken);
        setResult(data);
        setPhase("results");
      } catch {
        setActionError("Your answers are still here, but they could not be submitted. Check your connection and try again.");
      } finally {
        setSubmitting(false);
      }
    },
    [set, submitting, token]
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
    setActionError(null);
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
        <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-xl items-center px-5">
          <LearningLoadError message={error || "This practice set is not available."} onRetry={() => setRetryKey((value) => value + 1)} />
        </main>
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
        />
        <PremiumGate open={gateOpen} onClose={() => setGateOpen(false)} />
      </StandalonePage>
    );
  }

  if (set.questions.length === 0) {
    return (
      <StandalonePage>
        <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-xl items-center px-5">
          <div className="w-full rounded-lg border border-border bg-surface p-6 text-center shadow-card">
            <h1 className="text-xl font-semibold text-textPrimary">This practice round is not ready yet.</h1>
            <p className="mt-2 text-sm leading-6 text-textSecondary">No questions have been published for this round. Choose another practice session while the content is reviewed.</p>
            <Link href="/learn/practice" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-[5px] bg-primary px-5 text-sm font-semibold text-white">Browse practice</Link>
          </div>
        </main>
      </StandalonePage>
    );
  }

  if (phase === "playing" && current) {
    return (
      <>
        <PracticeQuestionScreen
          actionError={actionError}
          currentIndex={currentIndex}
          isAuthenticated={isAuthenticated}
          isLast={isLast}
          onBack={() => setCurrentIndex((value) => Math.max(0, value - 1))}
          onCheck={checkAnswer}
          onChoose={chooseAnswer}
          onDismissError={() => setActionError(null)}
          progress={progress}
          question={current}
          questionCount={set.questions.length}
          selected={selected}
          setTitle={set.title}
          submitting={submitting}
        />
        <SignInModal
          open={signInOpen}
          onClose={() => setSignInOpen(false)}
          onSuccess={(authenticatedToken) => submitAnswers(answers, authenticatedToken)}
        />
      </>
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
        title={set.title}
        description={set.description}
        primaryLabel="Start practice"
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
      <Link href="/learn/practice" aria-label="PesaRoute practice" className="inline-flex min-h-11 items-center">
        <BrandLogo priority />
      </Link>
    </header>
  );
}

function PracticeIntro({
  description,
  onPrimary,
  primaryLabel,
  set,
  title,
  topic
}: {
  description: string;
  onPrimary: () => void;
  primaryLabel: string;
  set: PracticeSetDetail;
  title: string;
  topic: string;
}) {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-start px-5 py-10 sm:py-14 lg:py-20">
      <div className="mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:gap-16">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold leading-tight text-textPrimary sm:text-4xl">{title}</h1>
          <p className="mt-4 text-base leading-7 text-textSecondary">{description}</p>

          <div className="mt-7 flex flex-wrap gap-2">
            <Link href="/learn/practice" className="inline-flex min-h-11 items-center justify-center rounded-[6px] border border-borderStrong bg-surface px-5 text-sm font-semibold text-textPrimary transition hover:bg-surfaceSubtle">
              Back to practice
            </Link>
            <button
              type="button"
              onClick={onPrimary}
              className="inline-flex min-h-11 items-center justify-center rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark"
            >
              {primaryLabel}
            </button>
          </div>
        </div>

        <section aria-labelledby="practice-round-details" className="border-y border-border bg-surface">
          <h2 id="practice-round-details" className="border-b border-border px-5 py-4 text-base font-semibold text-textPrimary">This practice round</h2>
          <IntroFeature icon={Target} title="Focus" body={topic} />
          <IntroFeature icon={Zap} title="Questions" body={`${set.question_count} ${set.question_count === 1 ? "question" : "questions"}`} />
          <IntroFeature icon={Award} title="Completion" body={`${set.xp_reward} XP after submission`} />
        </section>
      </div>
    </main>
  );
}

function PracticeQuestionScreen({
  actionError,
  currentIndex,
  isAuthenticated,
  isLast,
  onBack,
  onCheck,
  onChoose,
  onDismissError,
  progress,
  question,
  questionCount,
  selected,
  setTitle,
  submitting
}: {
  actionError: string | null;
  currentIndex: number;
  isAuthenticated: boolean;
  isLast: boolean;
  onBack: () => void;
  onCheck: () => void;
  onChoose: (value: string) => void;
  onDismissError: () => void;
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
      {actionError ? (
        <div className="border-y border-danger/20 bg-danger/[0.06] px-5 py-3" role="alert">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4">
            <p className="text-sm text-danger">{actionError}</p>
            <button type="button" onClick={onDismissError} className="min-h-11 shrink-0 text-sm font-semibold text-danger underline underline-offset-4">Dismiss</button>
          </div>
        </div>
      ) : null}
      <main className="mx-auto w-full max-w-3xl px-5 pt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-textTertiary">
          Question {currentIndex + 1} of {questionCount}
        </p>
        <fieldset>
          <legend className="mt-5 text-base font-medium leading-7 text-textPrimary">{question.prompt}</legend>
          <p className="mt-2 text-sm text-textSecondary">{setTitle}</p>
          <div className="mt-7 space-y-2">
          {question.options.map((option, optionIndex) => {
            const active = selected === option;
            return (
              <label
                key={option}
                className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[6px] border px-4 py-3 text-left text-sm font-medium transition focus-within:ring-2 focus-within:ring-primary/20 ${
                  active ? "border-primary bg-primarySoft text-textPrimary" : "border-border bg-surface text-textPrimary hover:border-borderStrong"
                }`}
              >
                <input className="sr-only" type="radio" name={`practice-question-${question.id}`} value={option} checked={active} onChange={() => onChoose(option)} />
                <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-[4px] border text-xs font-semibold ${active ? "border-primary bg-primary text-white" : "border-border text-textTertiary"}`}>
                  {optionIndex + 1}
                </span>
                <span>{option}</span>
              </label>
            );
          })}
          </div>
        </fieldset>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 border-t border-border bg-surface px-5 py-4">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button type="button" onClick={onBack} disabled={currentIndex === 0} className="inline-flex min-h-11 min-w-11 items-center justify-center text-sm font-semibold text-textSecondary transition hover:text-textPrimary disabled:opacity-40">
              Back
            </button>
          </div>
          <button
            type="button"
            onClick={onCheck}
            disabled={!selected || submitting}
            className="inline-flex min-h-11 min-w-24 items-center justify-center rounded-[8px] bg-primary px-6 text-sm font-semibold text-white transition hover:bg-primaryDark disabled:cursor-not-allowed disabled:opacity-50"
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
      <Link href="/learn/practice" aria-label="PesaRoute practice" className="inline-flex min-h-11 items-center justify-self-start">
        <BrandLogo priority />
      </Link>
      <div className="flex w-full items-center gap-8 justify-self-center">
        <Link href="/learn/practice" aria-label="Practice home" className="flex h-11 w-11 flex-none items-center justify-center rounded-[4px] text-textPrimary hover:bg-surfaceSubtle">
          <Home className="h-4 w-4" aria-hidden />
        </Link>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surfaceMuted" role="progressbar" aria-label={`${Math.round(progress)}% of practice complete`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
        </div>
        <span className="w-11 flex-none text-right text-xs font-semibold tabular-nums text-textTertiary" aria-hidden>{Math.round(progress)}%</span>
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
          <Link href="/learn/practice" className="inline-flex min-h-11 items-center justify-center rounded-[4px] border border-border bg-surface px-5 text-sm font-semibold text-textPrimary transition hover:bg-surfaceSubtle">
            More practice
          </Link>
          <button type="button" onClick={onRestart} className="inline-flex min-h-11 items-center justify-center rounded-[4px] border border-primary bg-surface px-5 text-sm font-semibold text-primary transition hover:bg-primarySoft">
            Practice again
          </button>
          <Link href="/learn/my-activity" className="inline-flex min-h-11 items-center justify-center rounded-[4px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">
            View activity
          </Link>
        </div>
      </main>
    </StandalonePage>
  );
}

function IntroFeature({ body, icon: Icon, title }: { body: string; icon: PracticeIcon; title: string }) {
  return (
    <div className="grid grid-cols-[24px_minmax(0,1fr)] gap-3 border-b border-border px-5 py-4 last:border-b-0">
      <Icon className="mt-0.5 h-5 w-5 text-primary" aria-hidden />
      <div>
        <p className="text-sm font-semibold text-textPrimary">{title}</p>
        <p className="mt-1 text-sm leading-5 text-textSecondary">{body}</p>
      </div>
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
  if (set.kind === "review_recent") return "Course review";
  if (set.kind === "weak_area") return "Focused review";
  const value = `${set.title} ${set.description} ${set.kind}`.toLowerCase();
  if (value.includes("scam") || value.includes("red flag")) return "Scam defense";
  if (value.includes("treasury") || value.includes("t-bill") || value.includes("bond")) return "Treasury";
  if (value.includes("sacco") || value.includes("chama")) return "SACCO/chama";
  if (value.includes("liquidity") || value.includes("withdraw")) return "Liquidity";
  if (value.includes("land")) return "Land";
  if (value.includes("mmf") || value.includes("money market")) return "MMF";
  return "Decision practice";
}
