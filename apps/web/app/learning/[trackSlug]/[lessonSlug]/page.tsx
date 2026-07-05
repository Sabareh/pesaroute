import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calculator,
  ChevronLeft,
  ChevronRight,
  FileText,
  ListChecks,
  Menu,
  PenLine,
  ShieldCheck
} from "lucide-react";
import { BrandLockup } from "../../../components/BrandLockup";
import { allLessons, findLesson, relatedPassportHref, type LessonPack } from "../../content";
import { LessonExercise } from "./LessonExercise";

type Lesson = LessonPack["lessons"][number];

export function generateStaticParams() {
  return allLessons().map(({ pack, lesson }) => ({
    lessonSlug: lesson.slug,
    trackSlug: pack.track.slug
  }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ lessonSlug: string; trackSlug: string }>;
}): Promise<Metadata> {
  const { lessonSlug, trackSlug } = await params;
  const entry = findLesson(trackSlug, lessonSlug);
  if (!entry) {
    return { title: "Learning Lesson | PesaRoute" };
  }
  return {
    description: entry.lesson.summary,
    title: `${entry.lesson.title} | PesaRoute Learning`
  };
}

export default async function LearningLessonPage({
  params
}: {
  params: Promise<{ lessonSlug: string; trackSlug: string }>;
}) {
  const { lessonSlug, trackSlug } = await params;
  const entry = findLesson(trackSlug, lessonSlug);
  if (!entry) {
    notFound();
  }

  const { lesson, pack } = entry;
  const lessonIndex = Math.max(
    0,
    pack.lessons.findIndex((item) => item.slug === lesson.slug)
  );
  const progress = Math.round(((lessonIndex + 1) / Math.max(pack.lessons.length, 1)) * 100);
  const previousLesson = pack.lessons[lessonIndex - 1];
  const nextLesson = pack.lessons[lessonIndex + 1];
  const script = lessonScript(lesson);
  const slidePoints = buildSlidePoints(lesson);
  const exercise = buildExercise(lesson);
  const passportHref = relatedPassportHref(pack.track.slug);
  const simulatorHref = lesson.simulator_cta?.href || "/simulate";

  return (
    <div className="min-h-screen bg-[#F3F5FA] text-[#071426]">
      <header className="sticky top-0 z-30 border-b border-[#DCE1EA] bg-[#F8F9FC]/95 backdrop-blur">
        <div className="grid min-h-12 grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 text-[13px]">
          <div className="flex min-w-0 items-center gap-2">
            <Link className="inline-flex items-center gap-2 font-semibold text-[#071426] hover:text-[#1D8B5A]" href="/learning">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Learning
            </Link>
            <span className="hidden text-[#758296] sm:inline">/</span>
            <span className="hidden truncate font-semibold text-[#334155] sm:inline">{pack.course.title}</span>
          </div>
          <div className="inline-flex items-center overflow-hidden rounded-[5px] border border-[#AEB8C8] bg-white text-[12px] font-semibold text-[#071426]">
            <Link
              aria-label="Previous lesson"
              className={`flex h-9 w-10 items-center justify-center border-r border-[#AEB8C8] ${previousLesson ? "hover:bg-[#EEF1F5]" : "pointer-events-none opacity-40"}`}
              href={previousLesson ? `/learning/${pack.track.slug}/${previousLesson.slug}` : "#"}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </Link>
            <a className="flex h-9 items-center gap-2 px-4" href="#course-outline">
              <Menu className="h-4 w-4" aria-hidden />
              Course outline
            </a>
            <Link
              aria-label="Next lesson"
              className={`flex h-9 w-10 items-center justify-center border-l border-[#AEB8C8] ${nextLesson ? "hover:bg-[#EEF1F5]" : "pointer-events-none opacity-40"}`}
              href={nextLesson ? `/learning/${pack.track.slug}/${nextLesson.slug}` : "#"}
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="flex justify-end gap-3 text-[12px] font-semibold text-[#334155]">
            <span>{lesson.xp_reward} XP</span>
            <span>{progress}%</span>
          </div>
        </div>
      </header>

      <main className="grid w-full max-w-none gap-10 px-10 py-4 xl:grid-cols-[300px_minmax(0,1fr)_76px] xl:gap-16 xl:px-16 2xl:gap-20 2xl:px-20">
        <aside className="hidden xl:block">
          <div className="sticky top-[68px] rounded-[7px] border border-[#D7DCE5] bg-[#071426] p-4 text-white shadow-[0_10px_28px_rgba(7,20,36,0.09)]">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[12px] font-semibold text-[#AEB8C8]">PesaRoute course</p>
              <span className="rounded-[5px] bg-white/10 px-2 py-1 text-[11px] font-semibold text-[#C7D2E2]">
                {lessonIndex + 1}/{pack.lessons.length}
              </span>
            </div>
            <h2 className="mt-4 text-[16px] font-semibold leading-snug">{pack.track.title}</h2>
            <p className="mt-2 text-[13px] leading-6 text-[#C7D2E2]">{pack.track.description}</p>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-[#1D8B5A]" style={{ width: `${progress}%` }} />
            </div>
            <div className="mt-6 space-y-3">
              {script.map((item, index) => (
                <a
                  className={`block rounded-[6px] border p-3 text-[13px] leading-5 transition ${
                    index === 0
                      ? "border-[#1D8B5A] bg-[#1D8B5A]/15"
                      : "border-white/10 bg-white/[0.03] hover:border-white/25"
                  }`}
                  href={`#section-${index}`}
                  key={`${item.title}-${index}`}
                >
                  <span className="block font-semibold text-white">{index + 1}. {item.title}</span>
                  <span className="mt-1 line-clamp-3 block text-[#C7D2E2]">{item.text}</span>
                </a>
              ))}
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="rounded-[7px] border border-[#D7DCE5] bg-white p-6 shadow-[0_10px_28px_rgba(7,20,36,0.09)] sm:p-8 lg:min-h-[620px] lg:p-10">
            <div className="relative min-h-[540px] overflow-hidden rounded-[7px] border border-[#ECEFF4] bg-[#FDFDFB]">
              <SlidePattern />
              <div className="relative z-10 flex min-h-[540px] flex-col p-8 sm:p-10 lg:p-12">
                <div className="max-w-[820px]">
                  <p className="text-[22px] leading-8 text-[#334155]">{pack.track.title}</p>
                  <h1 className="mt-4 max-w-[980px] text-[38px] font-semibold leading-[1.08] text-[#071426] sm:text-[52px]">
                    {lesson.title}
                  </h1>
                  <p className="mt-5 max-w-[760px] text-[19px] leading-8 text-[#405064]">{lesson.hook || lesson.summary}</p>
                  <ul className="mt-9 grid max-w-[900px] gap-4 text-[21px] leading-8 text-[#071426]">
                    {slidePoints.map((point) => (
                      <li className="flex gap-3" key={point}>
                        <span className="mt-[11px] h-2 w-2 flex-none rounded-full bg-[#071426]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-5 border-t border-[#D7DCE5] pt-5">
                  <div className="opacity-35 grayscale">
                    <BrandLockup fixedLight markSize={28} textClassName="text-[22px]" />
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-semibold uppercase text-[#758296]">{lesson.lesson_type.replace(/_/g, " ")}</p>
                    <p className="mt-1 text-[18px] font-semibold text-[#071426]">{pack.course.title}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-2">
              <Link
                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-[5px] border border-[#AEB8C8] bg-white px-4 text-[13px] font-semibold text-[#071426] transition hover:bg-[#EEF1F5] ${previousLesson ? "" : "pointer-events-none opacity-40"}`}
                href={previousLesson ? `/learning/${pack.track.slug}/${previousLesson.slug}` : "#"}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
                Previous
              </Link>
              <Link
                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-[5px] bg-[#1D8B5A] px-4 text-[13px] font-semibold text-white transition hover:bg-[#166D47] ${nextLesson ? "" : "pointer-events-none opacity-40"}`}
                href={nextLesson ? `/learning/${pack.track.slug}/${nextLesson.slug}` : "#"}
              >
                Continue
                <ChevronRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="flex gap-2">
              <a className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[5px] border border-[#AEB8C8] bg-white px-4 text-[13px] font-semibold text-[#071426] transition hover:bg-[#EEF1F5]" href="#exercise">
                <FileText className="h-4 w-4" aria-hidden />
                Practice scenario
              </a>
              <Link className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[5px] border border-[#AEB8C8] bg-white px-4 text-[13px] font-semibold text-[#071426] transition hover:bg-[#EEF1F5]" href={simulatorHref}>
                <Calculator className="h-4 w-4" aria-hidden />
                Simulate
              </Link>
            </div>
          </div>

          <section className="mt-8 grid gap-4" id="sections">
            {script.map((item, index) => (
              <article
                className="rounded-[6px] border border-[#D7DCE5] bg-white p-5 shadow-[0_8px_20px_rgba(7,20,36,0.05)]"
                id={`section-${index}`}
                key={`${item.title}-${index}`}
              >
                <p className="text-[12px] font-semibold text-[#758296]">Section {index + 1}</p>
                <h2 className="mt-2 text-[22px] font-semibold leading-tight text-[#071426]">{item.title}</h2>
                <p className="mt-3 text-[15px] leading-7 text-[#405064]">{item.text}</p>
              </article>
            ))}
          </section>

          <div className="mt-8" id="exercise">
            <LessonExercise
              action={lesson.action}
              correctAnswer={exercise.correctAnswer}
              explanation={exercise.explanation}
              options={exercise.options}
              passportHref={passportHref}
              question={exercise.question}
              scenarioText={lesson.scenario.text}
              scenarioTitle={lesson.scenario.title}
              simulatorHref={simulatorHref}
            />
          </div>

          <section className="mt-8 rounded-[6px] border border-[#D7DCE5] bg-white p-5 shadow-[0_8px_20px_rgba(7,20,36,0.05)]" id="course-outline">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[12px] font-semibold text-[#758296]">Course outline</p>
                <h2 className="mt-1 text-[22px] font-semibold text-[#071426]">{pack.course.title}</h2>
              </div>
              <span className="text-[13px] font-semibold text-[#405064]">{pack.lessons.length} lessons</span>
            </div>
            <div className="mt-5 divide-y divide-[#E2E6EE] rounded-[6px] border border-[#E2E6EE]">
              {pack.lessons.map((item, index) => {
                const active = item.slug === lesson.slug;
                return (
                  <Link
                    className={`grid gap-3 p-4 text-[13px] transition sm:grid-cols-[32px_1fr_auto] sm:items-center ${
                      active ? "bg-[#F0FAF5]" : "hover:bg-[#F7F8FB]"
                    }`}
                    href={`/learning/${pack.track.slug}/${item.slug}`}
                    key={item.slug}
                  >
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-semibold ${active ? "bg-[#1D8B5A] text-white" : "bg-[#EEF1F5] text-[#405064]"}`}>
                      {index + 1}
                    </span>
                    <span>
                      <span className="block font-semibold text-[#071426]">{item.title}</span>
                      <span className="mt-1 block text-[#627084]">{item.summary}</span>
                    </span>
                    <span className="font-semibold text-[#405064]">{item.xp_reward} XP</span>
                  </Link>
                );
              })}
            </div>
          </section>
        </section>

        <aside className="hidden xl:block">
          <div className="sticky top-[68px] flex min-h-[520px] flex-col items-center gap-5 rounded-[7px] border border-[#D7DCE5] bg-white p-3 text-center shadow-[0_10px_28px_rgba(7,20,36,0.09)]">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F6EF] text-[13px] font-semibold text-[#1D8B5A]">
                {progress}%
              </div>
              <p className="mt-2 text-[11px] font-semibold text-[#627084]">Progress</p>
            </div>
            <a className="flex flex-col items-center gap-1 text-[11px] font-semibold text-[#627084] hover:text-[#071426]" href="#sections">
              <FileText className="h-5 w-5" aria-hidden />
              Notes
            </a>
            <a className="flex flex-col items-center gap-1 text-[11px] font-semibold text-[#627084] hover:text-[#071426]" href="#exercise">
              <ListChecks className="h-5 w-5" aria-hidden />
              Exercise
            </a>
            <Link className="flex flex-col items-center gap-1 text-[11px] font-semibold text-[#627084] hover:text-[#071426]" href="/learn/my-activity">
              <PenLine className="h-5 w-5" aria-hidden />
              Journal
            </Link>
            <Link className="mt-auto flex flex-col items-center gap-1 text-[11px] font-semibold text-[#627084] hover:text-[#071426]" href="/professional">
              <ShieldCheck className="h-5 w-5" aria-hidden />
              Review
            </Link>
          </div>
        </aside>
      </main>
    </div>
  );
}

function buildSlidePoints(lesson: Lesson) {
  const firstSection = lesson.sections[0];
  const concept = lesson.key_concepts?.[0]?.text || (firstSection ? sectionText(firstSection) : "") || lesson.introduction;
  return [
    shorten(concept, 110),
    shorten(lesson.scenario.text, 110),
    shorten(lesson.takeaway, 110)
  ];
}

function lessonScript(lesson: Lesson) {
  const sections = [
    { title: "Welcome", text: lesson.introduction },
    ...lesson.sections.slice(0, 4).map((section, index) => ({
      title: sectionTitle(section, index),
      text: sectionText(section)
    })),
    { title: lesson.scenario.title, text: lesson.scenario.text },
    { title: "Mistake to avoid", text: lesson.mistake },
    { title: "Action step", text: lesson.action },
    { title: "Takeaway", text: lesson.takeaway }
  ];
  return sections.filter((section) => section.text);
}

function buildExercise(lesson: Lesson) {
  const fallbackOptions = [
    "Compare fees, liquidity, risk, and provider rules before deciding",
    "Choose the option with the highest visible return",
    "Send money first and verify later",
    "Ask only for screenshots of past payouts"
  ];
  return {
    question: lesson.quiz_prompt?.question || "What is the safest next step before this money moves?",
    options: lesson.quiz_prompt?.options?.length ? lesson.quiz_prompt.options : fallbackOptions,
    correctAnswer: lesson.quiz_prompt?.correct_answer || fallbackOptions[0],
    explanation:
      lesson.quiz_prompt?.explanation ||
      "PesaRoute rewards the thinking process: compare the route, test the numbers, note the risks, then decide what extra verification is needed."
  };
}

function sectionTitle(section: Lesson["sections"][number], index?: number) {
  if (typeof section === "string") {
    return typeof index === "number" ? `Teaching section ${index + 1}` : section.slice(0, 48);
  }
  return section.title || (typeof index === "number" ? `Teaching section ${index + 1}` : "Teaching section");
}

function sectionText(section: Lesson["sections"][number]) {
  return typeof section === "string" ? section : section.text;
}

function shorten(text: string, limit: number) {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (trimmed.length <= limit) {
    return trimmed;
  }
  return `${trimmed.slice(0, limit - 1).trim()}...`;
}

function SlidePattern() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -right-24 -top-24 h-[360px] w-[360px] rounded-full border border-[#1D8B5A]/[0.16]" />
      <div className="absolute -right-8 top-8 h-[250px] w-[250px] rounded-full border border-[#1D8B5A]/[0.11]" />
      <div className="absolute bottom-12 right-14 h-32 w-32 rounded-full border border-[#1D8B5A]/[0.18]" />
      <div className="absolute bottom-4 right-28 h-20 w-20 rounded-full border border-[#1D8B5A]/[0.24]" />
      <div className="absolute bottom-[118px] right-4 h-px w-[360px] rotate-[-18deg] bg-[#1D8B5A]/[0.10]" />
      <div className="absolute bottom-[92px] right-0 h-px w-[410px] rotate-[-18deg] bg-[#1D8B5A]/[0.10]" />
      <div className="absolute bottom-[66px] right-0 h-px w-[460px] rotate-[-18deg] bg-[#1D8B5A]/[0.10]" />
      <div className="absolute bottom-10 left-0 h-px w-full bg-[#E2E6EE]" />
      <span className="absolute bottom-6 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[72px] font-semibold leading-none text-[#071426]/[0.045] sm:text-[108px]">
        PesaRoute
      </span>
    </div>
  );
}
