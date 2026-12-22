"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PremiumCard, TrustBadge } from "../../../components/maliprime";
import { useAuth } from "../../../lib/auth";
import { learningApi, type AssessmentDetail, type AssessmentSubmitResult } from "../../../lib/learning";
import { LearningLoadError, LearningPageSkeleton, PremiumGate, QuestionStepper, SignInModal } from "../../ui";

type Phase = "intro" | "playing" | "results";

export default function AssessmentPlayerPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug as string;
  const { token, ready, isAuthenticated } = useAuth();
  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<AssessmentSubmitResult | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [pendingAnswers, setPendingAnswers] = useState<Record<string, string> | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!ready || !slug) return;
    let active = true;
    setLoading(true);
    setError(null);
    learningApi
      .assessmentDetail(slug, token)
      .then((data) => active && setAssessment(data))
      .catch(() => active && setError("Could not load this assessment."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, slug, token, retryKey]);

  async function submit(answers: Record<string, string>, authenticatedToken?: string) {
    if (!assessment) return;
    const submissionToken = authenticatedToken || token;
    if (!submissionToken) {
      setPendingAnswers(answers);
      setSignInOpen(true);
      return;
    }
    setSubmitting(true);
    setActionError(null);
    try {
      const data = await learningApi.submitAssessment(assessment.slug, answers, submissionToken);
      setResult(data);
      setPendingAnswers(null);
      setPhase("results");
    } catch {
      setActionError("Your answers are still here, but they could not be submitted. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !ready) return <LearningPageSkeleton label="Loading assessment" showBack />;
  if (error || !assessment) return <LearningLoadError message={error || "This assessment is not available."} onRetry={() => setRetryKey((value) => value + 1)} />;

  if (assessment.locked) {
    return (
      <div className="mx-auto max-w-2xl">
        <PremiumCard className="border-amber/30 text-center">
          <h1 className="text-xl font-semibold">{assessment.title}</h1>
          <p className="mt-2 text-sm text-textSecondary">This assessment is part of premium learning.</p>
          <button type="button" onClick={() => setGateOpen(true)} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-[6px] bg-primary px-5 text-sm font-semibold text-white">
            See Premium
          </button>
        </PremiumCard>
        <PremiumGate open={gateOpen} onClose={() => setGateOpen(false)} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/learn/assessments" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-textSecondary transition hover:text-textPrimary">
        <ChevronLeft className="h-4 w-4" aria-hidden /> All assessments
      </Link>

      {phase === "intro" ? (
        <PremiumCard className="mt-4">
          <p className="text-xs font-semibold uppercase text-textTertiary">Assess</p>
          <h1 className="mt-2 text-2xl font-semibold">{assessment.title}</h1>
          <p className="mt-2 text-sm leading-6 text-textSecondary">{assessment.description}</p>
          <ul className="mt-4 space-y-1.5 text-sm text-textSecondary">
            <li>• {assessment.question_count} question{assessment.question_count === 1 ? "" : "s"}.</li>
            <li>• No time limit. Private to you.</li>
            <li>• Earn {assessment.xp_reward} XP when you complete it.</li>
          </ul>
          {!isAuthenticated ? (
            <p className="mt-4 rounded-lg border border-border bg-surfaceSubtle px-4 py-3 text-sm text-textSecondary">
              Sign in to submit and earn XP.
            </p>
          ) : null}
          {assessment.questions.length === 0 ? (
            <p className="mt-4 rounded-lg border border-border bg-surfaceSubtle px-4 py-3 text-sm text-textSecondary">This assessment has no published questions yet. Please choose another self-check.</p>
          ) : null}
          <button
            type="button"
            onClick={() => setPhase("playing")}
            disabled={assessment.questions.length === 0}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-[6px] bg-primary px-6 text-sm font-semibold text-white transition hover:bg-primaryDark disabled:cursor-not-allowed disabled:opacity-50"
          >
            Start
          </button>
        </PremiumCard>
      ) : null}

      {phase === "playing" ? (
        <PremiumCard className="mt-4">
          {actionError ? (
            <div className="mb-4 flex items-center justify-between gap-4 rounded-[5px] border border-danger/20 bg-danger/[0.06] p-3" role="alert">
              <p className="text-sm text-danger">{actionError}</p>
              <button type="button" onClick={() => setActionError(null)} className="min-h-11 shrink-0 text-sm font-semibold text-danger underline underline-offset-4">Dismiss</button>
            </div>
          ) : null}
          <QuestionStepper
            questions={assessment.questions}
            submitting={submitting}
            submitLabel={isAuthenticated ? "See result" : "Sign in to submit"}
            onComplete={(answers) => void submit(answers)}
          />
        </PremiumCard>
      ) : null}

      {phase === "results" && result ? (
        <PremiumCard className="mt-4 border-emerald/20 bg-mint">
          <p className="text-xs font-semibold uppercase text-textTertiary">Your result</p>
          <p className="mt-1 text-2xl font-semibold">{result.result_label || `${result.score}%`}</p>
          <div className="mt-2 flex gap-2">
            <TrustBadge tone="muted">Score {result.score}%</TrustBadge>
            <TrustBadge tone={result.passed ? "emerald" : "amber"}>{result.passed ? "Completed" : "Keep practising"}</TrustBadge>
            <TrustBadge tone="muted">{result.xp_awarded > 0 ? `+${result.xp_awarded} XP` : "XP already earned"}</TrustBadge>
          </div>
          <p className="mt-3 text-sm text-textSecondary">
            This is a private, educational self-check. It does not recommend any specific product.
          </p>
          <div className="mt-4 flex gap-3">
            <Link href="/learn/tracks" className="inline-flex min-h-11 items-center justify-center rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark">
              Explore tracks
            </Link>
            <Link href="/learn/my-activity" className="inline-flex min-h-11 items-center justify-center rounded-[6px] border border-border bg-surface px-5 text-sm font-semibold text-textPrimary transition hover:bg-surfaceSubtle">
              View activity
            </Link>
          </div>
        </PremiumCard>
      ) : null}

      <PremiumGate open={gateOpen} onClose={() => setGateOpen(false)} />
      <SignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        onSuccess={(authenticatedToken) => pendingAnswers ? submit(pendingAnswers, authenticatedToken) : undefined}
      />
    </div>
  );
}
