"use client";

import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Headphones,
  LockKeyhole,
  PlayCircle,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { StudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import type {
  CourseLesson,
  CourseStage,
  CourseStageContentExam,
  CourseStageExam,
} from "@/src/features/products/data/courseStages";
import { cn } from "@/src/lib/utils";

type TeacherFoundationCourseViewProps = {
  slug: string;
  data: StudentCourseLearningData | null;
};

function getStatusTone(
  isPassed: boolean,
  needsReview: boolean,
  status: string | null,
  isLocked: boolean,
) {
  if (isLocked) {
    return "bg-[#edf1ef] text-[#53605d]";
  }
  if (isPassed || status === "accepted" || status === "completed") {
    return "bg-emerald-100 text-emerald-800";
  }
  if (status === "rejected" || status === "failed") {
    return "bg-rose-100 text-rose-800";
  }
  if (needsReview || status === "pending") {
    return "bg-amber-100 text-amber-800";
  }
  return "bg-primary/10 text-primary";
}

export default function TeacherFoundationCourseView({
  slug,
  data,
}: TeacherFoundationCourseViewProps) {
  const stages = data?.stages ?? [];
  const defaultOpenStageId =
    stages.find((s) => s.isActive)?.id ??
    stages.find((s) => s.status !== "locked" && s.status !== "completed")?.id ??
    stages[0]?.id ??
    null;

  const [openStageIds, setOpenStageIds] = useState<Record<number, boolean>>(
    defaultOpenStageId ? { [defaultOpenStageId]: true } : {},
  );

  if (!data) {
    return (
      <div className="flex flex-col gap-6" dir="rtl">
        <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xs">
          <AlertCircle
            className="mx-auto size-10 text-rose-500"
            aria-hidden
          />
          <h1 className="mt-4 text-xl font-bold text-[#17211f]">
            تعذر تحميل مراحل البرنامج التأهيلي
          </h1>
          <p className="mt-2 text-sm text-[#53605d]">
            تحقق من إتاحة البرنامج أو اجتياز الخطوة الأولى من مسار التأهيل.
          </p>
          <Link
            href="/teacher/qualification?step=2"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary/90"
          >
            <ArrowRight className="size-4" aria-hidden />
            <span>العودة لمسار التأسيس</span>
          </Link>
        </div>
      </div>
    );
  }

  const totalStages = stages.length;
  const completedStages = stages.filter(
    (stage) => stage.status === "completed" || stage.progressPercentage >= 100,
  ).length;
  const overallProgress =
    totalStages > 0
      ? Math.round(
          stages.reduce((acc, stage) => acc + stage.progressPercentage, 0) /
            totalStages,
        )
      : 0;

  const toggleStage = (stageId: number) => {
    setOpenStageIds((prev) => ({ ...prev, [stageId]: !prev[stageId] }));
  };

  const buildLessonHref = (lessonId: number) =>
    `/teacher/foundation/courses/${encodeURIComponent(slug)}/lessons/${lessonId}`;

  const buildQuizHref = (
    target: "lesson" | "content" | "stageExam" | "finalExam",
    id: number,
    quizId?: number,
    category?: string,
  ) => {
    const params = new URLSearchParams({ target, id: String(id) });
    if (quizId != null) params.set("quizId", String(quizId));
    if (category) params.set("category", category);
    return `/teacher/foundation/courses/${encodeURIComponent(slug)}/quiz?${params.toString()}`;
  };

  const renderLessonItem = (lesson: CourseLesson) => {
    const isCompleted = lesson.isCompleted || (lesson.hasQuiz && lesson.isPassed);
    const lessonUrl = buildLessonHref(lesson.id);

    return (
      <div
        key={`lesson-${lesson.id}`}
        className={cn(
          "rounded-2xl border p-4 transition",
          lesson.isLocked
            ? "border-[#e2eae7] bg-[#f8fbfa] opacity-75"
            : "border-[#d8e2df] bg-white hover:border-[#b7cdc7]",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3 text-right">
            <div
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                lesson.isLocked
                  ? "bg-[#edf1ef] text-[#7a8683]"
                  : isCompleted
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-[#E9F6F4] text-[#0F4C46]",
              )}
            >
              {lesson.isLocked ? (
                <LockKeyhole className="size-4" aria-hidden />
              ) : isCompleted ? (
                <CheckCircle2 className="size-5" aria-hidden />
              ) : lesson.type === "video" ? (
                <Video className="size-4" aria-hidden />
              ) : lesson.type === "audio" ? (
                <Headphones className="size-4" aria-hidden />
              ) : (
                <PlayCircle className="size-4" aria-hidden />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {lesson.isLocked ? (
                  <span className="text-sm font-bold text-[#17211f]">
                    {lesson.number}. {lesson.title}
                  </span>
                ) : (
                  <Link
                    href={lessonUrl}
                    className="text-sm font-bold text-[#17211f] transition hover:text-[#0F4C46]"
                  >
                    {lesson.number}. {lesson.title}
                  </Link>
                )}
                {lesson.typeLabel ? (
                  <span className="rounded-full bg-[#F1F5F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#53605d]">
                    {lesson.typeLabel}
                  </span>
                ) : null}
              </div>
              {lesson.subtitle ? (
                <p className="mt-0.5 truncate text-xs text-[#69726f]">
                  {lesson.subtitle}
                </p>
              ) : null}
              {lesson.isLocked && lesson.lockedMessage ? (
                <p className="mt-1 text-xs font-medium text-amber-700">
                  {lesson.lockedMessage}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isCompleted ? (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                مكتمل
              </span>
            ) : null}

            {!lesson.isLocked ? (
              <Link
                href={lessonUrl}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d5e3e0] px-3.5 py-1.5 text-xs font-bold text-[#0F4C46] transition hover:bg-[#f4faf9]"
              >
                <span>عرض الدرس</span>
              </Link>
            ) : null}

            {!lesson.isLocked && lesson.hasQuiz ? (
              <Link
                href={buildQuizHref("lesson", lesson.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition",
                  lesson.isPassed
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                    : "bg-primary text-white hover:bg-primary/90",
                )}
              >
                <ClipboardCheck className="size-3.5" aria-hidden />
                <span>
                  {lesson.isPassed ? "اجتزت الاختبار" : "اختبار الدرس"}
                </span>
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    );
  };

  const renderContentExam = (stageId: number, exam: CourseStageContentExam) => {
    const tone = getStatusTone(
      exam.isPassed,
      exam.needsReview,
      exam.status,
      exam.isLocked,
    );

    return (
      <div
        key={`content-exam-${exam.id}`}
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4",
          exam.isLocked
            ? "border-[#e2eae7] bg-[#f8fbfa] opacity-75"
            : "border-[#cfe3df] bg-[#f5fbfa]",
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-2xs">
            {exam.isLocked ? (
              <LockKeyhole className="size-4 text-[#7a8683]" aria-hidden />
            ) : (
              <ClipboardCheck className="size-5" aria-hidden />
            )}
          </div>
          <div>
            <p className="text-sm font-bold text-[#17211f]">{exam.title}</p>
            <p className="text-xs text-[#53605d]">اختبار محتوى المرحلة</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {exam.statusLabel ? (
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-bold",
                tone,
              )}
            >
              {exam.statusLabel}
            </span>
          ) : null}
          {!exam.isLocked ? (
            <Link
              href={buildQuizHref("content", stageId, exam.id)}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-white transition hover:bg-primary/90"
            >
              <span>
                {exam.isPassed || exam.needsReview ? "عرض الاختبار" : "بدء الاختبار"}
              </span>
            </Link>
          ) : null}
        </div>
      </div>
    );
  };

  const renderStageExamCard = (
    stage: CourseStage,
    exam: CourseStageExam,
    category?: string,
  ) => {
    const tone = getStatusTone(
      exam.isPassed,
      exam.needsReview,
      exam.status,
      exam.isLocked,
    );

    return (
      <div
        key={`stage-exam-${exam.id}-${category ?? "default"}`}
        className={cn(
          "flex flex-col gap-2 rounded-2xl border p-4",
          exam.isLocked
            ? "border-[#e2eae7] bg-[#f8fbfa] opacity-75"
            : "border-[#d8e2df] bg-white",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#0F4C46]/10 text-[#0F4C46]">
              {exam.isLocked ? (
                <LockKeyhole className="size-4 text-[#7a8683]" aria-hidden />
              ) : (
                <Award className="size-5" aria-hidden />
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-[#17211f]">{exam.title}</p>
              <p className="text-xs text-[#53605d]">اختبار المرحلة</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {exam.statusLabel ? (
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold",
                  tone,
                )}
              >
                {exam.statusLabel}
              </span>
            ) : null}
            {!exam.isLocked ? (
              <Link
                href={buildQuizHref("stageExam", stage.id, exam.id, category)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C46] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#0c3c37]"
              >
                <span>
                  {exam.isPassed || exam.needsReview
                    ? "عرض النتيجة"
                    : "بدء الاختبار"}
                </span>
              </Link>
            ) : null}
          </div>
        </div>

        {exam.feedback ? (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
            ملاحظة المراجع: {exam.feedback}
          </p>
        ) : null}
      </div>
    );
  };

  const courseFinalExam = data.course.final_exam ?? null;
  const finalExamId = courseFinalExam?.id ?? 0;
  const hasFinalExam = Boolean(courseFinalExam?.has_quiz);
  const finalExamPassed = courseFinalExam?.is_passed === true;
  const finalExamPending = courseFinalExam?.needs_review === true;
  const finalExamStatus = courseFinalExam?.status ?? null;
  const finalExamRejected = finalExamStatus === "rejected";
  const finalExamLocked = courseFinalExam?.is_locked ?? true;
  const finalExamStatusLabel = courseFinalExam?.status_label ?? null;
  const finalExamTitle =
    courseFinalExam?.title || "الاختبار النهائي للتأسيس";
  const finalExamFeedback = courseFinalExam?.feedback ?? null;
  const canOpenFinalExam =
    hasFinalExam &&
    (!finalExamLocked ||
      finalExamPending ||
      finalExamPassed ||
      finalExamRejected);

  return (
    <div className="flex flex-col gap-6" dir="rtl">
      <section className="rounded-3xl border border-[#d8e2df] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Link
              href="/teacher/qualification?step=2"
              className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <ArrowRight className="size-3.5" aria-hidden />
              <span>العودة إلى مسار التأسيس</span>
            </Link>
            <div className="flex items-center gap-2.5">
              <BookOpen className="size-6 text-[#0F4C46]" aria-hidden />
              <h1 className="text-2xl font-bold text-[#17211f]">
                {data.course.title}
              </h1>
            </div>
          </div>

          <div className="min-w-[200px] rounded-2xl border border-[#e3ece9] bg-[#f7faf9] px-4 py-3">
            <div className="flex items-center justify-between text-xs font-bold text-[#0F4C46]">
              <span>تقدم المراحل</span>
              <span>
                {completedStages} / {totalStages} ({overallProgress}%)
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#dfeae6]">
              <div
                className="h-full rounded-full bg-[#0F4C46] transition-all"
                style={{ width: `${Math.min(100, Math.max(0, overallProgress))}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-4">
        {stages.map((stage) => {
          const isOpen = !!openStageIds[stage.id];
          const isStageLocked = stage.status === "locked";
          const hasOrderedItems = stage.contentItems.length > 0;
          const stageExamsList =
            stage.stageExams.length > 0
              ? stage.stageExams
              : stage.exam
                ? [{ ...stage.exam, categories: [] as string[] }]
                : [];

          return (
            <section
              key={stage.id}
              className="overflow-hidden rounded-3xl border border-[#d8e2df] bg-white shadow-xs"
            >
              <button
                type="button"
                onClick={() => toggleStage(stage.id)}
                className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-right transition hover:bg-[#f9fcfb] sm:p-6"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold",
                      isStageLocked
                        ? "bg-[#edf1ef] text-[#7a8683]"
                        : stage.status === "completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-[#0F4C46] text-white",
                    )}
                  >
                    {isStageLocked ? (
                      <LockKeyhole className="size-5" aria-hidden />
                    ) : stage.status === "completed" ? (
                      <CheckCircle2 className="size-5" aria-hidden />
                    ) : (
                      stage.number
                    )}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#17211f]">
                      {stage.title}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#53605d]">
                      <span>
                        {stage.completedItems} / {stage.totalItems} عنصر مكتمل
                      </span>
                      <span>•</span>
                      <span>{stage.progressPercentage}%</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
                      getStatusTone(
                        stage.status === "completed",
                        stage.status === "pending",
                        stage.status,
                        isStageLocked,
                      ),
                    )}
                  >
                    {stage.status === "pending" ? (
                      <Clock className="size-3.5" aria-hidden />
                    ) : null}
                    <span>{stage.statusLabel || "متاح"}</span>
                  </span>
                  {isOpen ? (
                    <ChevronUp className="size-5 text-[#53605d]" aria-hidden />
                  ) : (
                    <ChevronDown className="size-5 text-[#53605d]" aria-hidden />
                  )}
                </div>
              </button>

              {isOpen ? (
                <div className="flex flex-col gap-3 border-t border-[#edf2f0] bg-[#fbfdfc] p-5 sm:p-6">
                  {hasOrderedItems ? (
                    stage.contentItems.map((item) =>
                      item.kind === "lesson"
                        ? renderLessonItem(item.lesson)
                        : renderContentExam(stage.id, item.exam),
                    )
                  ) : (
                    <>
                      {stage.lessons.map(renderLessonItem)}
                      {stage.contentExams.map((exam) =>
                        renderContentExam(stage.id, exam),
                      )}
                    </>
                  )}

                  {stageExamsList.map((exam) =>
                    exam.categories.length > 1
                      ? exam.categories.map((cat) =>
                          renderStageExamCard(stage, exam, cat),
                        )
                      : renderStageExamCard(stage, exam, exam.categories[0]),
                  )}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      {hasFinalExam ? (
        <section className="rounded-3xl border border-[#0F4C46]/20 bg-gradient-to-l from-[#eef7f6] to-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={cn(
                  "flex size-12 shrink-0 items-center justify-center rounded-2xl",
                  finalExamPassed
                    ? "bg-emerald-100 text-emerald-700"
                    : finalExamLocked && !canOpenFinalExam
                      ? "bg-[#edf1ef] text-[#7a8683]"
                      : "bg-[#0F4C46] text-white",
                )}
              >
                {finalExamPassed ? (
                  <CheckCircle2 className="size-6" aria-hidden />
                ) : finalExamLocked && !canOpenFinalExam ? (
                  <LockKeyhole className="size-5" aria-hidden />
                ) : (
                  <Award className="size-6" aria-hidden />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-[#17211f]">
                    {finalExamTitle}
                  </h2>
                  <span
                    className={cn(
                      "rounded-full px-3 py-0.5 text-xs font-bold",
                      getStatusTone(
                        finalExamPassed,
                        finalExamPending,
                        finalExamStatus,
                        finalExamLocked && !canOpenFinalExam,
                      ),
                    )}
                  >
                    {finalExamPassed
                      ? "مكتمل"
                      : finalExamLocked && !canOpenFinalExam
                        ? "مغلق"
                        : finalExamStatusLabel || "متاح"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#53605d]">
                  {finalExamPassed
                    ? "اجتزت الاختبار النهائي للتأسيس بنجاح."
                    : finalExamPending
                      ? "تم تسليم الاختبار النهائي وهو قيد المراجعة."
                      : finalExamLocked && !canOpenFinalExam
                        ? "يُفتح الاختبار النهائي بعد إتمام جميع المراحل."
                        : "أكمل الاختبار النهائي لاعتماد مسار التأسيس."}
                </p>
              </div>
            </div>

            {canOpenFinalExam ? (
              <Link
                href={buildQuizHref("finalExam", finalExamId)}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F4C46] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#0c3c37]"
              >
                <ClipboardCheck className="size-4" aria-hidden />
                <span>
                  {finalExamPending
                    ? "عرض حالة المراجعة"
                    : finalExamPassed || finalExamRejected
                      ? "عرض النتيجة"
                      : "بدء الاختبار النهائي"}
                </span>
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d8e2df] bg-white px-4 py-2 text-xs font-semibold text-[#69726f]">
                <LockKeyhole className="size-3.5" aria-hidden />
                <span>مغلق حتى إتمام المراحل</span>
              </span>
            )}
          </div>

          {finalExamFeedback ? (
            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
              ملاحظة المراجع: {finalExamFeedback}
            </p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
