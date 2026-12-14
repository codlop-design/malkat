"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  CirclePlay,
  ClipboardCheck,
  LockKeyhole,
} from "lucide-react";

import type { StudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import type { CourseStage } from "@/src/features/products/data/courseStages";
import { getLessonStartMode } from "@/src/features/products/lib/courseLessonStart";

const statusStyles: Record<string, string> = {
  completed: "bg-[#d3f7e8] text-[#00513e]",
  in_progress: "bg-[#d9f3ee] text-[#00655c]",
  pending: "bg-[#fff0c7] text-[#8a5b00]",
  rejected: "bg-[#fde4db] text-[#984c35]",
  locked: "bg-[#edf1ef] text-[#66716e]",
};

function safeProgress(value: number) {
  return Math.max(0, Math.min(100, Math.round(value || 0)));
}

export default function StudentCourseLearningPage({
  course,
  stages,
}: StudentCourseLearningData) {
  const progress = safeProgress(course.progress_percentage);
  const [expandedStage, setExpandedStage] = useState<number | null>(
    stages.find((stage) => stage.isActive)?.id ?? null,
  );
  const lastStage = stages.at(-1);
  const finalEvaluationPassed = lastStage?.exam?.isPassed === true;
  const finalEvaluationLocked = !lastStage?.exam || lastStage.exam.isLocked;
  const coursePageHref = `/student/courses/${encodeURIComponent(course.slug)}`;
  const finalEvaluationHref = lastStage?.exam
    ? `/products/courses/${encodeURIComponent(course.slug)}/assessments/${lastStage.id}?${new URLSearchParams({
        returnTo: coursePageHref,
        ...(lastStage.exam.isPassed ? { review: "1" } : {}),
      }).toString()}`
    : null;

  return (
    <div className="min-h-screen bg-[#fafafa] pb-12 pt-5 sm:pt-7" dir="rtl">
      <div className="container mx-auto max-w-[1320px] px-4 sm:px-7 xl:px-10">
        <nav
          aria-label="مسار التنقل"
          className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#69726f] sm:text-sm"
        >
          <Link href="/" className="transition-colors hover:text-[#00655c]">
            الرئيسية
          </Link>
          <ChevronLeft aria-hidden="true" className="size-3.5" />
          <Link
            href="/profile?tab=programs"
            className="transition-colors hover:text-[#00655c]"
          >
            برامجي
          </Link>
          <ChevronLeft aria-hidden="true" className="size-3.5" />
          <span className="max-w-[45vw] truncate font-medium text-[#34413e]">
            {course.title}
          </span>
        </nav>

        {progress === 100 ? (
          <div className="mb-3 flex w-fit items-center gap-2 rounded-lg border border-[#c8e4d7] bg-[#edf8f2] px-3 py-2 text-xs font-semibold text-[#00655c] sm:text-sm">
            <Award aria-hidden="true" className="size-4" />
            <span>مبروك، أتممت المساق 100%</span>
          </div>
        ) : null}

        <section className="grid gap-5 rounded-2xl border border-[#d8e0dd] bg-white p-4 shadow-[0_2px_12px_rgba(24,53,47,0.04)] sm:p-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center lg:gap-7 lg:p-7">
          <div className="order-2 min-w-0 lg:order-1">
            <div className="mb-3 flex flex-wrap gap-2">
              {course.age_group ? (
                <span className="rounded-full bg-[#fff0c7] px-3 py-1 text-[11px] font-medium text-[#7b5b0b]">
                  {course.age_group}
                </span>
              ) : null}
              <span className="rounded-full bg-[#edf5f2] px-3 py-1 text-[11px] font-medium text-[#42615a]">
                {course.total_stages} مراحل تعليمية
              </span>
            </div>
            <h1 className="text-xl font-bold leading-relaxed text-[#181d1c] sm:text-2xl lg:text-[28px]">
              {course.title}
            </h1>
            {course.overview ? (
              <p className="mt-2 max-w-4xl text-xs leading-6 text-[#64716d] sm:text-sm sm:leading-7">
                {course.overview}
              </p>
            ) : null}

            <div className="mt-5 rounded-xl border border-[#d9e2df] bg-[#f6f9f7] px-3 py-3 sm:px-4">
              <div className="mb-2 flex items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-medium text-[#34413e]">تقدمك في المساق</span>
                <span className="shrink-0 font-semibold text-[#00655c]" dir="rtl">
                  {progress}% ({course.completed_stages} من {course.total_stages} مراحل)
                </span>
              </div>
              <div
                aria-label={`نسبة التقدم في المساق ${progress}%`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="h-2 overflow-hidden rounded-full bg-[#e3ebe7]"
                role="progressbar"
              >
                <span
                  className="block h-full rounded-full bg-[#00655c] transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              {course.current_stage ? (
                <p className="mt-2 text-[11px] text-[#69726f] sm:text-xs">
                  المرحلة الحالية: {course.current_stage}
                </p>
              ) : null}
            </div>
          </div>

          <div className="order-1 h-48 overflow-hidden rounded-xl bg-[#edf5f2] sm:h-56 lg:order-2 lg:h-[230px]">
            {course.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={course.image}
                alt={course.title}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-[#00655c]/55">
                <BookOpen aria-hidden="true" className="size-16" strokeWidth={1.2} />
              </div>
            )}
          </div>
        </section>

        <section className="mt-8 sm:mt-10" aria-labelledby="course-stages-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="course-stages-title"
                className="text-lg font-bold text-[#181d1c] sm:text-xl"
              >
                خريطة مراحل المساق
              </h2>
              <p className="mt-1 text-xs text-[#69726f] sm:text-sm">
                تابع تقدمك وافتح المرحلة التالية بعد إتمام متطلباتها.
              </p>
            </div>
            <span className="text-xs font-medium text-[#00655c] sm:text-sm">
              {course.completed_stages} من {course.total_stages} مراحل مكتملة
            </span>
          </div>

          {stages.length ? (
            <div className="relative flex flex-col gap-3">
              <div
                aria-hidden="true"
                className="absolute bottom-5 right-[15px] top-5 w-px bg-[#cbd8d3] sm:right-[17px]"
              />
              {stages.map((stage) => (
                <CourseStageCard
                  key={stage.id}
                  courseSlug={course.slug}
                  stage={stage}
                  expanded={expandedStage === stage.id}
                  onToggle={() =>
                    setExpandedStage((current) =>
                      current === stage.id ? null : stage.id,
                    )
                  }
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-[#d8e0dd] bg-white p-6 text-sm text-[#69726f]">
              لا توجد مراحل متاحة لهذا المساق حتى الآن.
            </div>
          )}

          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#d8e0dd] bg-[#edf4f1] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#63716d]">
                {finalEvaluationPassed ? (
                  <Check aria-hidden="true" className="size-4 text-[#0d8059]" />
                ) : (
                  <LockKeyhole aria-hidden="true" className="size-4" />
                )}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#34413e]">
                    التقييم النهائي للمساق
                  </h3>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-[#64716d]">
                    {finalEvaluationPassed
                      ? "مكتمل"
                      : finalEvaluationLocked
                        ? "مغلق"
                        : lastStage?.exam?.statusLabel || "متاح"}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-5 text-[#69726f]">
                  {finalEvaluationPassed
                    ? "اجتزت التقييم النهائي بنجاح."
                    : finalEvaluationLocked
                      ? "يُفتح التقييم بعد إتمام جميع مراحل المساق."
                      : lastStage?.exam?.needsReview
                        ? "تم إرسال إجابتك وبانتظار التصحيح."
                      : lastStage?.exam?.title || "أكمل التقييم النهائي للمساق."}
                </p>
              </div>
            </div>
            {finalEvaluationHref && !finalEvaluationLocked && !finalEvaluationPassed ? (
              <Link
                href={finalEvaluationHref}
                className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-[#087c6b] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#00655c] sm:self-auto"
              >
                <ClipboardCheck aria-hidden="true" className="size-3.5" />
                {lastStage?.exam?.needsReview ? "عرض تفاصيل التقييم" : "ابدأ التقييم"}
              </Link>
            ) : (
              <span className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#d2dfda] bg-white/70 px-3 text-xs font-medium text-[#69726f] sm:self-auto">
                <LockKeyhole aria-hidden="true" className="size-3.5" />
                {finalEvaluationPassed ? "تم اجتيازه" : "مغلق حتى إتمام المراحل"}
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function CourseStageCard({
  courseSlug,
  stage,
  expanded,
  onToggle,
}: {
  courseSlug: string;
  stage: CourseStage;
  expanded: boolean;
  onToggle: () => void;
}) {
  const completed = stage.status === "completed";
  const locked = stage.status === "locked";
  const stageProgress = safeProgress(stage.progressPercentage);
  const buttonLabel = completed
    ? "مراجعة المرحلة"
    : stage.status === "pending"
      ? "تفاصيل الاختبار"
      : stage.status === "rejected"
        ? "إعادة المحاولة"
        : locked
          ? "مرحلة مغلقة"
          : "كمل المرحلة";

  return (
    <article className="relative flex items-start gap-3 sm:gap-4">
      <span
        aria-hidden="true"
        className={`relative z-[1] mt-3 flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-[#fafafa] sm:size-9 ${
          completed
            ? "bg-[#087c6b] text-white"
            : locked
              ? "bg-[#e3e9e6] text-[#7d8985]"
              : stage.status === "pending" || stage.status === "rejected"
                ? "bg-[#a55a37] text-white"
                : "bg-[#087c6b] text-white"
        }`}
      >
        {completed ? (
          <Check className="size-4" />
        ) : locked ? (
          <LockKeyhole className="size-3.5" />
        ) : stage.status === "pending" ? (
          <ClipboardCheck className="size-4" />
        ) : (
          <CirclePlay className="size-4" />
        )}
      </span>

      <div
        className={`min-w-0 flex-1 overflow-hidden rounded-xl border bg-white transition-colors ${
          stage.isActive
            ? "border-[#b8d8cf] shadow-[0_2px_10px_rgba(0,101,92,0.07)]"
            : "border-[#d8e0dd]"
        }`}
      >
        <button
          type="button"
          aria-expanded={expanded}
          onClick={onToggle}
          className="flex w-full flex-col gap-3 p-3 text-right sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-5 sm:py-4"
        >
          <span className="min-w-0 flex-1">
            <span className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-medium text-[#69726f]">
                المرحلة {stage.number}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  statusStyles[stage.status] ?? statusStyles.locked
                }`}
              >
                {stage.statusLabel}
              </span>
            </span>
            <span className="block break-words text-sm font-semibold leading-6 text-[#202724] sm:text-base">
              {stage.title}
            </span>
            <span className="mt-1 block text-[11px] leading-5 text-[#69726f]">
              {stage.totalLessons} {stage.totalLessons === 1 ? "درس" : "دروس"}
              {stage.totalItems > 0 ? ` · ${stage.completedItems} من ${stage.totalItems} تقييمات مجتازة` : ""}
              {stage.exam ? ` · ${stage.exam.title}` : ""}
            </span>
            {!locked ? (
              <span className="mt-2 flex items-center gap-2">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e6eeea]">
                  <span
                    className="block h-full rounded-full bg-[#087c6b]"
                    style={{ width: `${stageProgress}%` }}
                  />
                </span>
                <span className="text-[10px] font-semibold text-[#087c6b]" dir="ltr">
                  {stageProgress}%
                </span>
              </span>
            ) : null}
          </span>

          <span
            className={`inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border px-3 text-xs font-semibold transition-colors sm:self-center ${
              locked
                ? "border-[#d7e0dc] bg-[#f5f8f6] text-[#86918d]"
                : stage.isActive
                  ? "border-[#087c6b] bg-[#087c6b] text-white"
                  : "border-[#c6d7d1] bg-[#f1f7f4] text-[#00655c]"
            }`}
          >
            {locked ? <LockKeyhole className="size-3.5" /> : null}
            {buttonLabel}
            <ChevronDown
              aria-hidden="true"
              className={`size-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
            />
          </span>
        </button>

        {expanded ? (
          <div className="border-t border-[#e7ece9] bg-[#fbfcfb] p-3 sm:px-5 sm:py-4">
            {stage.lessons.length ? (
              <ul className="flex flex-col gap-2">
                {stage.lessons.map((lesson) => {
                  const unlocked = !lesson.isLocked;
                  const startMode = getLessonStartMode(lesson);
                  const stagePageHref = `/student/courses/${encodeURIComponent(courseSlug)}/stages/${stage.id}`;

                  return (
                    <li
                      key={lesson.id}
                      className="flex flex-col gap-3 rounded-lg border border-[#e0e7e3] bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            lesson.isPassed || lesson.isCompleted
                              ? "bg-[#e0f3e9] text-[#087c6b]"
                              : unlocked
                                ? "bg-[#e4f2ef] text-[#00655c]"
                                : "bg-[#edf1ef] text-[#7c8783]"
                          }`}
                        >
                          {lesson.isPassed || lesson.isCompleted ? (
                            <Check className="size-3.5" />
                          ) : (
                            lesson.number
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block break-words text-xs font-semibold leading-5 text-[#34413e]">
                            {lesson.title}
                          </span>
                          {lesson.subtitle ? (
                            <span className="mt-0.5 block text-[11px] leading-5 text-[#77817d]">
                              {lesson.subtitle}
                            </span>
                          ) : null}
                        </span>
                      </div>
                      <span className="flex flex-wrap items-center gap-2 sm:shrink-0">
                        {unlocked ? (
                          startMode !== "none" ? (
                            <Link
                              href={stagePageHref}
                              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#087c6b] px-3 text-[11px] font-semibold text-white hover:bg-[#00655c]"
                            >
                              <CirclePlay className="size-3.5" />
                              {lesson.isCompleted ? "مراجعة المرحلة" : "ابدأ الدرس"}
                            </Link>
                          ) : (
                            <span className="inline-flex h-8 items-center rounded-md bg-[#f3f5f4] px-3 text-[11px] text-[#7c8783]">
                              لا يوجد محتوى متاح
                            </span>
                          )
                        ) : (
                          <span className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#f3f5f4] px-3 text-[11px] text-[#7c8783]">
                            <LockKeyhole className="size-3" />
                            مقفل
                          </span>
                        )}
                        {lesson.hasQuiz ? (
                          unlocked ? (
                            <Link
                              href={`${stagePageHref}#lesson-quizzes`}
                              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#c6d7d1] px-3 text-[11px] font-semibold text-[#00655c] hover:bg-[#edf5f2]"
                            >
                              <ClipboardCheck className="size-3.5" />
                              {lesson.isPassed ? "مراجعة الاختبار" : "الاختبار"}
                            </Link>
                          ) : (
                            <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#d9e1de] px-3 text-[11px] text-[#89938f]">
                              <LockKeyhole className="size-3" /> الاختبار
                            </span>
                          )
                        ) : null}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs text-[#69726f]">لا توجد دروس ظاهرة في هذه المرحلة.</p>
            )}
            {stage.exam ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f1f6f3] px-3 py-2 text-xs">
                <span className="font-medium text-[#34413e]">{stage.exam.title}</span>
                {stage.exam.isLocked ? (
                  <span className="inline-flex items-center gap-1 text-[#69726f]">
                    <LockKeyhole aria-hidden="true" className="size-3" />
                    {stage.exam.statusLabel || "مغلق"}
                  </span>
                ) : stage.exam.isPassed ? (
                  <span className="text-[#087c6b]">{stage.exam.statusLabel || "مجتاز"}</span>
                ) : (
                  <Link
                    href={`/student/courses/${encodeURIComponent(courseSlug)}/stages/${stage.id}#stage-assessment`}
                    className="font-semibold text-[#00655c] hover:underline"
                  >
                    {stage.exam.needsReview ? "تفاصيل التقييم" : "ابدأ الاختبار"}
                  </Link>
                )}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
