"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Calculator, CheckCircle2, ClipboardCheck, RotateCcw } from "lucide-react";

type LessonExerciseProps = {
  action: string;
  correctAnswer: string;
  explanation: string;
  options: string[];
  passportHref: string;
  question: string;
  scenarioText: string;
  scenarioTitle: string;
  simulatorHref: string;
};

// The embedded practice checkpoint for the /learning/[track]/[lesson] route.
// Same honest "decision canvas" language as the /learn/lessons player — a real
// action step + verification checklist, never a fake code editor.
export function LessonExercise({
  action,
  correctAnswer,
  explanation,
  options,
  passportHref,
  question,
  scenarioText,
  scenarioTitle,
  simulatorHref
}: LessonExerciseProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const isCorrect = selected === correctAnswer;
  const cleanOptions = useMemo(() => {
    const unique = Array.from(new Set(options.filter(Boolean)));
    return unique.length > 1 ? unique : [correctAnswer, "Move the money immediately", "Ignore fees and withdrawal rules"];
  }, [correctAnswer, options]);

  return (
    <section className="grid overflow-hidden rounded-[6px] border border-border bg-surface shadow-[0_10px_28px_rgba(11,18,32,0.09)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      {/* Left — scenario + question */}
      <div className="border-b border-border p-6 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2 text-caption uppercase text-ink3">
          <ClipboardCheck className="h-4 w-4 text-primary" aria-hidden />
          Decision check
        </div>
        <h2 className="mt-3 text-heading text-ink">{scenarioTitle}</h2>
        <p className="mt-3 text-small leading-6 text-ink2">{scenarioText}</p>
        <div className="mt-6 rounded-[6px] border border-border bg-surfaceSubtle p-4">
          <p className="text-small font-semibold text-ink">{question}</p>
          <div className="mt-4 grid gap-2.5">
            {cleanOptions.map((option, index) => {
              const active = selected === option;
              const correct = selected != null && option === correctAnswer;
              const wrongPick = active && !correct;
              return (
                <button
                  className={cx(
                    "flex items-start gap-3 rounded-[5px] border p-3 text-left text-small font-medium transition",
                    correct
                      ? "border-primary bg-greenSoft text-ink"
                      : wrongPick
                        ? "border-danger bg-dangerSoft text-ink"
                        : active
                          ? "border-primary bg-greenSoft/60 text-ink"
                          : "border-border bg-surface text-ink hover:border-borderStrong"
                  )}
                  key={option}
                  onClick={() => setSelected(option)}
                  type="button"
                >
                  <span className={cx("flex h-6 w-6 flex-none items-center justify-center rounded-[5px] text-caption font-semibold", correct ? "bg-primary text-white" : "bg-surface text-ink2")}>
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="pt-0.5">{option}</span>
                  {correct ? <CheckCircle2 className="ml-auto h-5 w-5 flex-none text-primary" aria-hidden /> : null}
                </button>
              );
            })}
          </div>
          {selected ? (
            <div className={cx("mt-4 rounded-[5px] border p-3 text-small leading-6", isCorrect ? "border-primary/40 bg-greenSoft text-ink" : "border-warning/40 bg-amberSoft text-ink")}>
              <p className="font-semibold">{isCorrect ? "Good decision logic." : "Not quite — slow down before money moves."}</p>
              <p className="mt-1 text-ink2">{explanation}</p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Right — decision canvas (no fake code editor) */}
      <div className="flex flex-col bg-surfaceInk p-6 text-white">
        <div className="flex items-center justify-between gap-3">
          <p className="text-caption uppercase text-white/55">Decision canvas</p>
          <span className="rounded-[5px] border border-white/15 px-2.5 py-1 text-caption text-white/70">KES · educational</span>
        </div>
        <div className="mt-5 rounded-[6px] border border-white/10 bg-white/[0.04] p-4">
          <p className="text-caption uppercase text-white/55">Your action step</p>
          <p className="mt-2 text-small leading-6 text-white/85">{action}</p>
        </div>
        <ul className="mt-4 flex flex-col gap-2 text-small leading-6 text-white/80">
          {["Check fees, tax questions, and withdrawal timing.", "Verify the provider independently.", "Write your reason — a range is fine."].map((item) => (
            <li className="flex items-start gap-3" key={item}>
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-auto grid gap-2.5 pt-6 sm:grid-cols-2">
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[5px] bg-primary px-4 text-small font-semibold text-white transition hover:bg-primaryStrong" href={simulatorHref}>
            <Calculator className="h-4 w-4" aria-hidden />
            Run simulator
          </Link>
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[5px] border border-white/20 px-4 text-small font-semibold text-white transition hover:bg-white/10" href={passportHref}>
            Compare details
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        {selected ? (
          <button
            className="mt-3 inline-flex items-center justify-center gap-2 text-caption font-semibold text-white/70 hover:text-white"
            onClick={() => setSelected(null)}
            type="button"
          >
            {isCorrect ? <CheckCircle2 className="h-4 w-4" aria-hidden /> : <RotateCcw className="h-4 w-4" aria-hidden />}
            Reset exercise
          </button>
        ) : null}
        <p className="mt-3 text-center text-caption leading-5 text-white/55">Educational estimate — not advice. PesaRoute never holds or moves your money.</p>
      </div>
    </section>
  );
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
