"use client";

import { useCoursePreview } from "./CoursePreview";
import Link from "next/link";
import {
  Award,
  Check,
  ChevronLeft,
  CirclePlay,
  ClipboardCheck,
  LockKeyhole,
} from "lucide-react";

import type { StudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import type { CourseStage } from "@/src/features/products/data/courseStages";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getRoleHomePath, getUserRole } from "@/src/features/auth/roles";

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
  const preview = useCoursePreview();
  const { user, isAuthReady } = useAuth();
  const role = isAuthReady ? getUserRole(user) : null;
  const hideProgressCard =
    preview === "teacher" ||
    preview === "organization" ||
    role === "instructor" ||
    role === "organization";
  const homeHref =
    preview === "teacher"
      ? "/teacher"
      : preview === "organization"
        ? "/organization/dashboard"
        : getRoleHomePath(role);
  const progress = safeProgress(course.progress_percentage);
  const finalExam = course.final_exam;
  const finalEvaluationPassed = finalExam?.is_passed === true;
  const finalEvaluationLocked = !finalExam || finalExam.is_locked;
  const finalEvaluationHref = finalExam?.has_quiz
    ? `/${preview ?? "student"}/courses/${encodeURIComponent(course.slug)}/final-assessment`
    : null;
  const canOpenFinal = Boolean(
    finalEvaluationHref &&
      (!finalEvaluationLocked ||
        finalExam?.needs_review ||
        finalEvaluationPassed ||
        finalExam?.status === "rejected"),
  );

  const allStagesDone =
    stages.length > 0 && stages.every((stage) => stage.status === "completed");
  const stagesProgress =
    stages.length > 0
      ? Math.round(
          stages.reduce((acc, stage) => acc + stage.progressPercentage, 0) /
            stages.length,
        )
      : progress;
  const anyStageRejected = stages.some((stage) => stage.status === "rejected");

  const wizardSteps = [
    {
      key: "enroll",
      num: "1",
      title: "التسجيل",
      subtitle: "مكتمل",
      state: "done" as const,
      href: null as string | null,
    },
    {
      key: "stages",
      num: "2",
      title: "المراحل",
      subtitle: allStagesDone ? "مكتمل (100%)" : `${stagesProgress}%`,
      state: allStagesDone
        ? ("done" as const)
        : anyStageRejected
          ? ("rejected" as const)
          : ("active" as const),
      href: "#course-stages-title",
    },
    ...(finalExam
      ? [
          {
            key: "final-exam",
            num: "3",
            title: "التقييم النهائي",
            subtitle: finalEvaluationPassed
              ? "مكتمل"
              : finalExam.needs_review
                ? "قيد المراجعة"
                : finalEvaluationLocked && !canOpenFinal
                  ? "مغلق"
                  : finalExam.status_label || "متاح",
            state: finalEvaluationPassed
              ? ("done" as const)
              : finalExam.status === "rejected"
                ? ("rejected" as const)
                : canOpenFinal
                  ? ("active" as const)
                  : ("locked" as const),
            href: canOpenFinal ? finalEvaluationHref : null,
          },
        ]
      : []),
    {
      key: "certificate",
      num: String(finalExam ? 4 : 3),
      title: "الشهادة",
      subtitle: finalEvaluationPassed || progress === 100 ? "متاحة الآن" : "بعد الاجتياز",
      state: finalEvaluationPassed || progress === 100 ? ("done" as const) : ("locked" as const),
      href:
        !preview && (finalEvaluationPassed || progress === 100)
          ? `/student/certificates/${encodeURIComponent(course.slug)}`
          : null,
    },
  ];

  const halfStepPct = 50 / wizardSteps.length;
  const totalSpanPct = 100 - 100 / wizardSteps.length;
  let lastReachedIdx = 0;
  wizardSteps.forEach((step, idx) => {
    if (step.state === "done" || step.state === "active" || step.state === "rejected") {
      lastReachedIdx = idx;
    }
  });
  const activeTrackPct =
    wizardSteps.length > 1
      ? (lastReachedIdx / (wizardSteps.length - 1)) * totalSpanPct
      : 0;

  return (
    <div className="min-h-screen bg-[#fafafa] pb-12 pt-5 sm:pt-7" dir="rtl">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-7 xl:px-0">
        <nav
          aria-label="مسار التنقل"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#69726f] sm:text-sm"
        >
          <Link href={homeHref} className="transition-colors hover:text-[#00655c]">
            الرئيسية
          </Link>
          <ChevronLeft aria-hidden="true" className="size-3.5" />
          <Link
            href={preview === "teacher" ? "/teacher" : "/profile?tab=programs"}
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

        <section className="grid gap-5 lg:grid-cols-[337px_minmax(0,1fr)] lg:items-center lg:gap-[17px]">
          <div className="order-2 min-w-0">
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
            <h1 className="text-xl font-bold leading-relaxed text-[#181d1c] sm:text-2xl lg:text-[32px]">
              {course.title}
            </h1>
            {course.overview ? (
              <p className="mt-2 max-w-4xl text-sm leading-7 text-[#64716d]">
                {course.overview}
              </p>
            ) : null}

            {!hideProgressCard ? (
              <div className="mt-5 rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] p-4">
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
                  className="h-3 overflow-hidden rounded-full bg-[#dfe3e1]"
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
            ) : null}
          </div>

          <div className="order-1 h-[210px] overflow-hidden rounded-xl bg-[#edf5f2] sm:h-[230px] lg:h-[248px]">
            {course.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={course.image}
                alt={course.title}
                className="size-full object-cover"
              />
            ) : null}
          </div>
        </section>

        <section
          aria-label="خطوات إتمام المساق"
          className="mt-6 rounded-3xl border border-[#d8e7e4] bg-white px-1 py-4 shadow-xs sm:px-4 sm:py-6"
        >
          <div className="relative w-full">
            <div
              aria-hidden
              className="absolute top-3.5 h-[2px] bg-[#dfe6e4] sm:top-5 sm:h-[3px]"
              style={{
                right: `${halfStepPct}%`,
                left: `${halfStepPct}%`,
              }}
            />
            <div
              aria-hidden
              className="absolute top-3.5 h-[2px] bg-[#008075] transition-all duration-300 sm:top-5 sm:h-[3px]"
              style={{
                right: `${halfStepPct}%`,
                width: `${activeTrackPct}%`,
              }}
            />
            <ol
              className="relative grid gap-1 sm:gap-2"
              style={{
                gridTemplateColumns: `repeat(${wizardSteps.length}, minmax(0, 1fr))`,
              }}
            >
              {wizardSteps.map((step) => {
                const isDone = step.state === "done";
                const isRejected = step.state === "rejected";
                const isActive = step.state === "active";
                const inner = (
                  <>
                    <span
                      className={`flex size-7 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-xs ring-2 ring-white transition sm:size-10 sm:text-sm sm:ring-4 ${
                        step.href ? "group-hover:scale-105" : ""
                      } ${
                        isDone || isActive
                          ? "bg-[#008075]"
                          : isRejected
                            ? "bg-rose-600"
                            : "bg-[#cbd5d2]"
                      }`}
                    >
                      {isDone ? (
                        <Check aria-hidden="true" className="size-3.5 sm:size-5" />
                      ) : (
                        step.num
                      )}
                    </span>
                    <span
                      className={`mt-2 line-clamp-2 text-[10px] leading-tight font-bold sm:mt-3 sm:text-sm ${
                        step.state === "locked" ? "text-[#8c9895]" : "text-[#17211f]"
                      }`}
                    >
                      {step.title}
                    </span>
                    <span
                      className={`mt-0.5 hidden text-[9px] leading-tight font-medium min-[401px]:block sm:text-[11px] ${
                        isRejected
                          ? "text-rose-600"
                          : isDone
                            ? "text-[#008075]"
                            : isActive
                              ? "text-[#53605d]"
                              : "text-[#9aa5a2]"
                      }`}
                    >
                      {step.subtitle}
                    </span>
                  </>
                );

                return (
                  <li key={step.key} className="flex flex-col items-center text-center">
                    {step.href ? (
                      <Link
                        href={step.href}
                        className="group flex flex-col items-center focus:outline-none"
                      >
                        {inner}
                      </Link>
                    ) : (
                      <div className="flex flex-col items-center">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="mt-8 sm:mt-10" aria-labelledby="course-stages-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="course-stages-title"
                className="text-lg font-bold text-[#181d1c] sm:text-2xl"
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
            <div className="relative flex flex-col gap-6">
              <div
                aria-hidden="true"
                className="absolute bottom-5 right-[15px] top-5 w-px bg-[#cbd8d3] sm:right-[17px]"
              />
              {stages.map((stage) => (
                <CourseStageCard
                  key={stage.id}
                  courseSlug={course.slug}
                  stage={stage}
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
                      : !finalExam
                        ? "غير متاح"
                        : finalEvaluationLocked
                        ? "مغلق"
                      : finalExam?.status_label || "متاح"}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-5 text-[#69726f]">
                  {finalEvaluationPassed
                    ? "اجتزت التقييم النهائي بنجاح."
                    : !finalExam
                      ? "لم يرسل الخادم تقويمًا نهائيًا لهذا المساق حتى الآن."
                      : finalEvaluationLocked
                      ? "يُفتح التقييم بعد إتمام جميع مراحل المساق."
                      : finalExam?.needs_review
                        ? "تم إرسال إجابتك وبانتظار التصحيح."
                      : finalExam?.title || "أكمل التقييم النهائي للمساق."}
                </p>
              </div>
            </div>
            {finalEvaluationHref && (!finalEvaluationLocked || finalExam?.needs_review || finalEvaluationPassed || finalExam?.status === "rejected") ? (
              <Link
                href={finalEvaluationHref}
                className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-[#087c6b] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#00655c] sm:self-auto"
              >
                <ClipboardCheck aria-hidden="true" className="size-3.5" />
                {finalExam?.needs_review
                  ? "عرض حالة المراجعة"
                  : finalEvaluationPassed
                    ? "عرض النتيجة"
                    : finalExam?.status === "rejected"
                      ? "شاهد النتيجة"
                      : preview
                        ? "عرض التقييم"
                        : "ابدأ التقييم"}
              </Link>
            ) : (
              <span className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#d2dfda] bg-white/70 px-3 text-xs font-medium text-[#69726f] sm:self-auto">
                <LockKeyhole aria-hidden="true" className="size-3.5" />
                {finalEvaluationPassed ? "تم اجتيازه" : !finalExam ? "غير متاح حاليًا" : finalExam?.needs_review ? "قيد المراجعة" : "مغلق حتى إتمام المراحل"}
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
}: {
  courseSlug: string;
  stage: CourseStage;
}) {
  const preview = useCoursePreview();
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
      <article className="relative flex items-start gap-4 sm:gap-6">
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
        <div className="flex w-full flex-col gap-3 p-4 text-right sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-6">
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
            {stage.isActive ? (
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

          <Link
            href={`/${preview ?? "student"}/courses/${encodeURIComponent(courseSlug)}/stages/${stage.id}#lesson-quizzes`}
            className={`inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border px-3 text-xs font-semibold transition-colors sm:self-center ${
              locked
                ? "border-[#d7e0dc] bg-[#f5f8f6] text-[#86918d]"
                : stage.isActive
                  ? "border-[#087c6b] bg-[#087c6b] text-white"
                  : "border-[#c6d7d1] bg-[#f1f7f4] text-[#00655c]"
            }`}
          >
            {locked ? <LockKeyhole className="size-3.5" /> : null}
            {preview ? "عرض المرحلة" : buttonLabel}
          </Link>
        </div>
      </div>
    </article>
  );
}
