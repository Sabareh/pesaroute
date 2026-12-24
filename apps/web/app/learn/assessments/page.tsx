"use client";

import { ArrowRight, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "../../lib/auth";
import { learningApi, type AssessmentListItem } from "../../lib/learning";
import { LearningListSkeleton, LearningLoadError } from "../ui";

export default function AssessmentsPage() {
  const { token, ready } = useAuth();
  const [assessments, setAssessments] = useState<AssessmentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    setLoading(true);
    setError(null);
    learningApi
      .assessments(token)
      .then((data) => active && setAssessments(data))
      .catch(() => active && setError("Assessments are temporarily unavailable. Check your connection and try again."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, token, retryKey]);

  return (
    <div className="mx-auto max-w-4xl">
      <header className="max-w-3xl border-b border-border pb-7">
        <h1 className="text-3xl font-semibold leading-tight text-textPrimary sm:text-4xl">Check your starting point.</h1>
        <p className="mt-3 text-base leading-7 text-textSecondary">Choose one private self-check for the decision in front of you. Assessments help you notice needs and habits; they do not recommend a product.</p>
      </header>

      {error ? (
        <div className="mt-6"><LearningLoadError message={error} onRetry={() => setRetryKey((value) => value + 1)} /></div>
      ) : loading ? (
        <LearningListSkeleton label="Loading assessments" />
      ) : assessments.length === 0 ? (
        <div className="border-b border-border py-10">
          <p className="text-sm font-semibold text-textPrimary">No assessments are published yet.</p>
          <p className="mt-1 text-sm text-textSecondary">Published self-checks will appear here.</p>
        </div>
      ) : (
        <div className="divide-y divide-border border-b border-border">
          {assessments.map((assessment) => (
            <Link key={assessment.id} href={`/learn/assessments/${assessment.slug}`} className="pr-learn-deferred-row group grid min-h-28 gap-4 py-5 transition active:bg-surfaceSubtle/60 hover:bg-surfaceSubtle/60 sm:grid-cols-[minmax(0,1fr)_180px_24px] sm:items-center sm:px-3">
              <span>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-base font-semibold text-textPrimary">{assessment.title}</span>
                  {assessment.is_premium ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-textSecondary"><LockKeyhole className="h-3.5 w-3.5" aria-hidden /> Premium</span>
                  ) : null}
                </span>
                <span className="mt-1 block max-w-2xl text-sm leading-6 text-textSecondary">{assessment.description}</span>
              </span>
              <span className="text-xs leading-5 text-textTertiary">
                <span className="block text-textSecondary">{assessment.scoring === "knowledge" ? "Knowledge check" : "Personal profile"}</span>
                <span className="block">{assessment.question_count} question{assessment.question_count === 1 ? "" : "s"} · {assessment.xp_reward} XP</span>
              </span>
              <ArrowRight className="hidden h-4 w-4 text-textTertiary transition group-hover:translate-x-1 group-hover:text-primary sm:block" aria-hidden />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
