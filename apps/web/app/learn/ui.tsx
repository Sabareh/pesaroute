"use client";

import Link from "next/link";
import { ChevronLeft, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { TrustBadge } from "../components/maliprime";
import { confidenceLabel } from "../lib/labels";
import { useAuth } from "../lib/auth";
import { safeExternalUrl } from "../lib/urls";
import type { StructuredBlock } from "../lib/learning";

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      {label ? <p className="mb-1 text-xs font-medium text-textSecondary">{label}</p> : null}
      <div className="h-2 w-full overflow-hidden rounded-full bg-surfaceSubtle" role="progressbar" aria-label={label || `${pct}% complete`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-emerald transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Chip({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 min-w-11 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
        active ? "border-primary bg-primary text-white" : "border-border bg-surface text-textSecondary hover:border-borderStrong"
      }`}
    >
      {label}
    </button>
  );
}

export function LessonTypeBadge({ type }: { type: string }) {
  const label = type.replace(/_/g, " ");
  const tone = type === "quiz" || type === "scenario" ? "amber" : type === "simulation" || type === "simulator" ? "emerald" : "muted";
  return <TrustBadge tone={tone}>{label}</TrustBadge>;
}

export function SourceFooter({
  sources,
  sourceLabel,
  confidence
}: {
  sources: { id: number; organization: string; title: string; url: string }[];
  sourceLabel: string;
  confidence: string;
}) {
  return (
    <div className="mt-6 border-t border-border pt-4">
      <p className="text-xs font-semibold uppercase text-textTertiary">Sources &amp; confidence</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <TrustBadge tone="muted">{confidenceLabel(confidence)}</TrustBadge>
        <TrustBadge tone="muted">{sourceLabel}</TrustBadge>
      </div>
      {sources.length > 0 ? (
        <ul className="mt-3 space-y-1 text-sm">
          {sources.map((source) => {
            const href = safeExternalUrl(source.url);
            return (
            <li key={source.id} className="break-words">
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-emerald underline">
                  {source.organization}: {source.title}
                </a>
              ) : (
                <span className="text-textSecondary">
                  {source.organization}: {source.title}
                </span>
              )}
            </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-3 text-sm leading-6 text-textSecondary">
          No primary source is attached yet. Treat this material as unverified until a source is published.
        </p>
      )}
    </div>
  );
}

export function StructuredContent({ blocks }: { blocks: StructuredBlock[] }) {
  if (!blocks || blocks.length === 0) {
    return null;
  }
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading":
            return (
              <h2 key={index} className="text-xl font-semibold text-textPrimary">
                {block.text}
              </h2>
            );
          case "paragraph":
            return (
              <p key={index} className="text-base leading-7 text-textSecondary">
                {block.text}
              </p>
            );
          case "scenario":
            return (
              <div key={index} className="rounded-lg border border-border bg-surface p-4">
                <p className="text-xs font-semibold uppercase text-textTertiary">{block.title || "Kenyan scenario"}</p>
                <p className="mt-1 text-base leading-7 text-textSecondary">{block.text}</p>
              </div>
            );
          case "definition":
            return (
              <div key={index} className="rounded-lg border border-border bg-surfaceSubtle p-4">
                <p className="text-sm font-semibold text-textPrimary">{block.term}</p>
                <p className="mt-1 text-sm leading-6 text-textSecondary">{block.text}</p>
              </div>
            );
          case "checklist":
            return (
              <div key={index}>
                <p className="text-sm font-semibold text-textPrimary">{block.title || "Checklist"}</p>
                <ul className="mt-2 space-y-1.5">
                  {(block.items || []).map((item, itemIndex) => (
                    <li key={itemIndex} className="flex gap-2 text-sm leading-6 text-textSecondary">
                      <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-emerald" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          case "caution":
            return (
              <div key={index} className="rounded-lg border border-amber/30 bg-surfaceSubtle p-4">
                <p className="text-xs font-semibold uppercase text-amber">{block.title || "What can go wrong"}</p>
                <p className="mt-1 text-sm leading-6 text-textSecondary">{block.text}</p>
              </div>
            );
          case "key_takeaway":
            return (
              <div key={index} className="rounded-lg border border-emerald/20 bg-mint p-4">
                <p className="text-xs font-semibold uppercase text-emerald">Key takeaway</p>
                <p className="mt-1 text-sm leading-6 text-textPrimary">{block.text}</p>
              </div>
            );
          case "comparison_table":
            return (
              <div key={index} className="overflow-x-auto">
                {block.title ? <p className="mb-2 text-sm font-semibold text-textPrimary">{block.title}</p> : null}
                <table className="w-full border-collapse text-sm">
                  {block.columns ? (
                    <thead>
                      <tr>
                        {block.columns.map((col) => (
                          <th key={col} className="border-b border-border py-2 text-left font-semibold text-textPrimary">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  ) : null}
                  <tbody>
                    {(block.rows || []).map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="border-b border-border py-2 pr-4 text-textSecondary">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "source_note":
            return (
              <p key={index} className="text-xs leading-5 text-textTertiary">
                {block.text}
              </p>
            );
          case "disclaimer":
            return null;
          default:
            return block.text ? (
              <div key={index} className="rounded-lg border border-border bg-surface p-4">
                {block.title ? <p className="text-xs font-semibold uppercase text-textTertiary">{block.title}</p> : null}
                <p className="mt-1 text-sm leading-6 text-textSecondary">{block.text}</p>
              </div>
            ) : null;
        }
      })}
    </div>
  );
}

export function Modal({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusDialog = window.requestAnimationFrame(() => {
      const firstControl = dialogRef.current?.querySelector<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      (firstControl ?? dialogRef.current)?.focus();
    });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const controls = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (controls.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusDialog);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="pr-dialog-backdrop absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        className="pr-overlay-surface relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-lg border border-border bg-surface p-6 pr-12"
        role="dialog"
        aria-label="PesaRoute dialog"
        aria-modal="true"
        tabIndex={-1}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-md border border-border text-textSecondary transition hover:bg-surfaceSubtle hover:text-textPrimary"
          aria-label="Close dialog"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
        {children}
      </div>
    </div>
  );
}

export function PremiumGate({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose}>
      <p className="text-xs font-semibold uppercase text-textTertiary">PesaRoute Premium</p>
      <h2 className="mt-2 text-2xl font-semibold text-textPrimary">Unlock deeper investment learning.</h2>
      <p className="mt-2 text-sm leading-6 text-textSecondary">
        Get advanced tracks, unlimited simulations, downloadable checklists, and professional review preparation.
      </p>
      <p className="mt-4 text-2xl font-semibold text-textPrimary">
        KES 300<span className="text-base font-medium text-textSecondary">/month</span>
      </p>
      <ul className="mt-4 space-y-2 text-sm text-textSecondary">
        {[
          "Advanced Kenyan investment tracks",
          "Unlimited practice",
          "Unlimited simulations",
          "Premium checklists",
          "Professional review prep"
        ].map((benefit) => (
          <li key={benefit} className="flex gap-2">
            <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-emerald" />
            {benefit}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-2">
        <Link
          href="/#pricing"
          className="inline-flex min-h-11 items-center justify-center rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark"
        >
          Unlock Premium
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-11 items-center justify-center rounded-[6px] border border-border bg-surface px-5 text-sm font-semibold text-textPrimary transition hover:bg-surfaceSubtle"
        >
          Continue with free lessons
        </button>
      </div>
    </Modal>
  );
}

export type StepQuestion = { id: number; prompt: string; options: { label: string; value: string }[] };

export function QuestionStepper({
  questions,
  submitting,
  submitLabel = "Submit",
  onComplete
}: {
  questions: StepQuestion[];
  submitting?: boolean;
  submitLabel?: string;
  onComplete: (answers: Record<string, string>) => void;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const current = questions[index];
  const selected = current ? answers[String(current.id)] : undefined;
  const isLast = index === questions.length - 1;

  const choose = useCallback(
    (value: string) => {
      if (!current) return;
      setAnswers((prev) => ({ ...prev, [String(current.id)]: value }));
    },
    [current]
  );

  const advance = useCallback(() => {
    if (!current || !answers[String(current.id)] || submitting) return;
    if (isLast) {
      onComplete({ ...answers });
    } else {
      setIndex((value) => value + 1);
    }
  }, [current, answers, isLast, onComplete, submitting]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!current) return;
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.tagName === "SELECT") return;
      const numeric = Number(event.key);
      if (numeric >= 1 && numeric <= current.options.length) {
        choose(current.options[numeric - 1].value);
      } else if (event.key === "Enter") {
        advance();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, choose, advance]);

  if (!current) return null;

  return (
    <div>
      <div className="mb-3">
        <ProgressBar value={((index + 1) / questions.length) * 100} label={`Question ${index + 1} of ${questions.length}`} />
      </div>
      <fieldset>
        <legend className="text-lg font-semibold text-textPrimary">{current.prompt}</legend>
        <div className="mt-4 space-y-2">
        {current.options.map((option, optionIndex) => {
          const active = selected === option.value;
          return (
            <label
              key={option.value}
              className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm font-medium transition ${
                active ? "border-primary bg-surfaceSubtle text-textPrimary" : "border-border bg-surface text-textSecondary hover:border-borderStrong"
              }`}
            >
              <input
                className="sr-only"
                type="radio"
                name={`question-${current.id}`}
                value={option.value}
                checked={active}
                onChange={() => choose(option.value)}
              />
              <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-md border text-xs font-semibold ${active ? "border-primary bg-primary text-white" : "border-border text-textTertiary"}`}>
                {optionIndex + 1}
              </span>
              {option.label}
            </label>
          );
        })}
        </div>
      </fieldset>
      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIndex((value) => Math.max(0, value - 1))}
          disabled={index === 0}
          className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-textSecondary disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden /> Back
        </button>
        <button
          type="button"
          onClick={advance}
          disabled={!selected || submitting}
          className="inline-flex min-h-11 items-center justify-center rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark disabled:opacity-50"
        >
          {isLast ? (submitting ? "Submitting…" : submitLabel) : "Next"}
        </button>
      </div>
      <p className="mt-3 text-xs text-textTertiary">Tip: press 1-{current.options.length} to choose, Enter to continue.</p>
    </div>
  );
}

export function SignInModal({
  open,
  onClose,
  onSuccess
}: {
  open: boolean;
  onClose: () => void;
  onSuccess?: (token: string) => void | Promise<void>;
}) {
  const { signIn, register } = useAuth();
  const fieldId = useId();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const normalizedUsername = username.trim();
    if (!normalizedUsername || !password || (mode === "register" && password.length < 8)) {
      setError(!normalizedUsername ? "Enter your username." : mode === "register" && password.length < 8 ? "Choose a password with at least 8 characters." : "Enter your password.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const session = mode === "signin"
        ? await signIn(normalizedUsername, password)
        : await register({
          username: normalizedUsername,
          password,
          email: email.trim() || undefined,
          invite_code: inviteCode.trim() || undefined
        });
      await onSuccess?.(session.token);
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function switchMode(next: "signin" | "register") {
    setMode(next);
    setError(null);
  }

  return (
    <Modal open={open} onClose={onClose}>
      <p className="text-xs font-semibold uppercase text-textTertiary">PesaRoute</p>
      <h2 className="mt-2 text-2xl font-semibold text-textPrimary">
        {mode === "signin" ? "Sign in to track progress" : "Create your account"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-textSecondary">Your learning, XP, and saved tracks sync across web and mobile.</p>

      <div className="mt-4 flex rounded-[6px] border border-border bg-surfaceSubtle p-1 text-sm font-semibold" aria-label="Account action">
        <button
          type="button"
          onClick={() => switchMode("signin")}
          aria-pressed={mode === "signin"}
          className={`min-h-11 flex-1 rounded-[4px] px-4 py-1.5 transition ${mode === "signin" ? "bg-surface text-textPrimary shadow-card" : "text-textSecondary"}`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => switchMode("register")}
          aria-pressed={mode === "register"}
          className={`min-h-11 flex-1 rounded-[4px] px-4 py-1.5 transition ${mode === "register" ? "bg-surface text-textPrimary shadow-card" : "text-textSecondary"}`}
        >
          Create account
        </button>
      </div>

      <form className="mt-4 space-y-3" onSubmit={submit} aria-describedby={error ? `${fieldId}-error` : undefined}>
        <label className="block" htmlFor={`${fieldId}-username`}>
          <span className="mb-1.5 block text-sm font-medium text-textPrimary">Username</span>
          <input
            id={`${fieldId}-username`}
            type="text"
            autoComplete="username"
            required
            maxLength={150}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base text-textPrimary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
        <label className="block" htmlFor={`${fieldId}-password`}>
          <span className="mb-1.5 block text-sm font-medium text-textPrimary">Password</span>
          <input
            id={`${fieldId}-password`}
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            required
            minLength={mode === "register" ? 8 : undefined}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base text-textPrimary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
        {mode === "register" ? (
          <>
            <label className="block" htmlFor={`${fieldId}-email`}>
              <span className="mb-1.5 block text-sm font-medium text-textPrimary">Email <span className="text-textTertiary">(optional)</span></span>
              <input
                id={`${fieldId}-email`}
                type="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base text-textPrimary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </label>
            <label className="block" htmlFor={`${fieldId}-invite`}>
              <span className="mb-1.5 block text-sm font-medium text-textPrimary">Invite code <span className="text-textTertiary">(private beta)</span></span>
              <input
                id={`${fieldId}-invite`}
                type="text"
                maxLength={64}
                value={inviteCode}
                onChange={(event) => setInviteCode(event.target.value)}
                className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base text-textPrimary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </label>
          </>
        ) : null}
        {error ? <p id={`${fieldId}-error`} className="text-sm font-medium text-danger" role="alert">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primaryDark disabled:opacity-60"
        >
          {loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>
    </Modal>
  );
}

export function LearningPageSkeleton({ label = "Loading learning content", showBack = false }: { label?: string; showBack?: boolean }) {
  return (
    <div className="mx-auto max-w-5xl" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">
        {showBack ? <div className="mb-3 h-11 w-28 rounded-[5px] bg-surfaceSubtle" /> : null}
        <div className="border-b border-border pb-8 pt-3">
          <div className="h-9 w-3/4 max-w-xl rounded-[5px] bg-surfaceSubtle" />
          <div className="mt-5 h-4 w-full max-w-2xl rounded-[5px] bg-surfaceSubtle" />
          <div className="mt-2 h-4 w-5/6 max-w-xl rounded-[5px] bg-surfaceSubtle" />
          <div className="mt-4 h-4 w-2/3 max-w-md rounded-[5px] bg-surfaceSubtle" />
          <div className="mt-6 h-11 w-36 rounded-[6px] bg-surfaceSubtle" />
        </div>
        <div className="border-b border-border py-5">
          <div className="h-4 w-3/5 max-w-sm rounded-[5px] bg-surfaceSubtle" />
        </div>
        <div className="pt-8">
          <div className="h-7 w-40 rounded-[5px] bg-surfaceSubtle" />
          <LearningListSkeleton rows={3} label="" />
        </div>
      </div>
    </div>
  );
}

export function LearningListSkeleton({ rows = 3, label = "Loading learning items" }: { rows?: number; label?: string }) {
  return (
    <div className="mt-5 divide-y divide-border border-y border-border" role={label ? "status" : undefined} aria-live={label ? "polite" : undefined} aria-busy={label ? "true" : undefined}>
      {label ? <span className="sr-only">{label}</span> : null}
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="grid min-h-28 gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_180px] sm:items-center sm:px-3" aria-hidden="true">
          <div>
            <div className="h-5 w-2/3 max-w-sm rounded-[5px] bg-surfaceSubtle" />
            <div className="mt-3 h-4 w-full max-w-2xl rounded-[5px] bg-surfaceSubtle" />
            <div className="mt-2 h-4 w-4/5 max-w-xl rounded-[5px] bg-surfaceSubtle" />
          </div>
          <div className="h-4 w-28 rounded-[5px] bg-surfaceSubtle" />
        </div>
      ))}
    </div>
  );
}

export function LearningLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-lg border border-danger/20 bg-danger/[0.06] p-5" role="alert">
      <p className="text-sm font-semibold text-textPrimary">This learning content could not load.</p>
      <p className="mt-1 text-sm leading-6 text-textSecondary">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex min-h-11 items-center justify-center rounded-[5px] border border-borderStrong bg-surface px-4 text-sm font-semibold text-textPrimary transition hover:bg-surfaceSubtle"
      >
        Try again
      </button>
    </div>
  );
}
