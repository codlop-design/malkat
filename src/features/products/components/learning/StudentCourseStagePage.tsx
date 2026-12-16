"use client";

import { useCoursePreview } from "./CoursePreview";
import Link from "next/link";
import BookLoader from "@/src/components/BookLoader";
import LoadingDots from "@/src/components/LoadingDots";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ClipboardCheck,
  FileText,
  Headphones,
  Hourglass,
  LockKeyhole,
  Play,
} from "lucide-react";

import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getUserRole } from "@/src/features/auth/roles";
import type { StudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import type { CourseLesson, CourseStage } from "@/src/features/products/data/courseStages";
import { courseLessonPerformanceTaskHref } from "@/src/features/products/types";
import { getCourseQuizClient } from "@/src/features/products/api/getCourseQuizClient";

type Props = StudentCourseLearningData & { stageId: number };

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value || 0)));
}

function lessonActionLabel(type: string) {
  switch (type) {
    case "video":
      return "مشاهدة";
    case "audio":
      return "استماع";
    case "text":
      return "اقرأ الآن";
    case "file":
      return "عرض PDF";
    default:
      return "فتح الملف";
  }
}

function LessonTypeIcon({ type }: { type: string }) {
  const Icon =
    type === "video"
      ? Play
      : type === "audio"
        ? Headphones
        : type === "text"
          ? BookOpen
          : FileText;

  return <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.7} />;
}

function examQuestionTypeLabel(type: string) {
  switch (type) {
    case "choice": return "اختيار من متعدد";
    case "essay": return "سؤال مقالي";
    case "image": return "صورة";
    case "audio": return "صوت";
    case "video": return "فيديو";
    case "file": return "ملف";
    default: return type;
  }
}

export default function StudentCourseStagePage({
  course,
  stages,
  stageId,
}: Props) {
  const preview = useCoursePreview();
  const { user, isAuthReady } = useAuth();
  const role = isAuthReady ? getUserRole(user) : null;
  const hideStageProgress =
    preview === "teacher" ||
    preview === "organization" ||
    role === "instructor" ||
    role === "organization";
  const [activeSection, setActiveSection] = useState<"content" | "tasks" | "assessments">("content");
  const [stageQuizState, setStageQuizState] = useState<{
    stageId: number;
    result: import("@/src/features/products/data/courseStages").CourseQuizLoadResult | null;
  } | null>(null);
  const stage = stages.find((item) => item.id === stageId)!;
  const completedLessons = Math.min(stage.completedLessons, stage.totalLessons);
  const progressTotal = stage.totalItems || stage.totalLessons;
  const progressCompleted = stage.totalItems
    ? Math.min(stage.completedItems, stage.totalItems)
    : completedLessons;
  const progress = progressTotal
    ? clampPercent((progressCompleted / progressTotal) * 100)
    : clampPercent(stage.progressPercentage);
  const courseHref = `/${preview ?? "student"}/courses/${encodeURIComponent(course.slug)}`;
  const stageHref = `/${preview ?? "student"}/courses/${encodeURIComponent(course.slug)}/stages/${stage.id}`;
  const lessonQuizReturn = `${stageHref}#lesson-quizzes`;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash === "#lesson-quizzes") setActiveSection("content");
      if (window.location.hash === "#stage-assessment") setActiveSection("assessments");
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!stage.exam || stage.exam.isLocked) return;

    let cancelled = false;
    void getCourseQuizClient(course.slug, stage.id, "stageExam").then((result) => {
      if (!cancelled) setStageQuizState({ stageId: stage.id, result });
    });
    return () => { cancelled = true; };
  }, [course.slug, stage.exam, stage.id]);

  const stageQuiz = stageQuizState?.stageId === stage.id ? stageQuizState.result : null;
  const isStageQuizLoading = Boolean(stage.exam && !stage.exam.isLocked) && stageQuizState?.stageId !== stage.id;
  const stageQuestions = stageQuiz?.mode === "active"
    ? stageQuiz.quiz.questions
    : stageQuiz?.mode === "review" ? stageQuiz.review.questions : [];
  const performanceTasks = stageQuestions.filter((question) => question.category === "performance_task");
  const stageAssessments = stageQuestions.filter((question) => question.category === "assessment");
  const stageExamPending = stage.exam?.status
    ? stage.exam.status === "pending"
    : stage.exam?.needsReview === true;
  const stageExamRejected = stage.exam?.status === "rejected";
  const stageExamPassed = Boolean(stage.exam?.isPassed || stage.exam?.status === "accepted");
  const stageExamStatus = stageExamPending
    ? "قيد المراجعة"
    : stageExamRejected
      ? "مطلوب تعديل"
      : null;

  return (
    <div className="min-h-screen bg-[#fafafa] pb-12 pt-5 sm:pt-7" dir="rtl">
      <div className="mx-auto w-full max-w-[1280px] px-4 lg:px-0">
        <nav
          aria-label="مسار التنقل"
          className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#69726f] sm:text-sm"
        >
          <Link href={preview === "teacher" ? "/teacher" : "/profile?tab=programs"} className="hover:text-[#00655c]">
            برامجي
          </Link>
          <ChevronLeft aria-hidden="true" className="size-3.5" />
          <Link href={courseHref} className="max-w-[35vw] truncate hover:text-[#00655c]">
            {course.title}
          </Link>
          <ChevronLeft aria-hidden="true" className="size-3.5" />
          <span className="max-w-[40vw] truncate font-medium text-[#00655c]">
            المرحلة {stage.number}: {stage.title}
          </span>
        </nav>

        <section className="flex flex-col gap-4 rounded-xl border border-[#cbd8d4] bg-white p-4 sm:p-5 lg:min-h-[166px] lg:flex-row lg:items-center lg:justify-between lg:gap-7 lg:px-6 lg:py-6">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] text-[#69726f] sm:text-xs">
              <span>{course.title}</span>
              <span aria-hidden="true">›</span>
              <span className="text-[#00655c]">المرحلة {stage.number}</span>
            </div>
            <h1 className="break-words text-lg font-bold leading-7 text-[#181d1c] sm:text-xl lg:text-[28px]">
              المرحلة {stage.number}: {stage.title}
            </h1>
            <p className="mt-1 text-xs text-[#69726f] sm:text-sm">
              {stage.statusLabel}
              {stage.totalLessons > 0
                ? ` · ${stage.totalLessons} ${stage.totalLessons === 1 ? "درس" : "دروس"}`
                : ""}
            </p>
          </div>
          {!hideStageProgress ? (
            <div className="w-full shrink-0 lg:w-[240px]">
              <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-[#34413e] sm:text-xs">
                <span>تقدم المرحلة</span>
                <span className="font-semibold text-[#00655c]" dir="ltr">
                  {progressCompleted} / {progressTotal}
                </span>
              </div>
              <div
                aria-label={`تقدم المرحلة ${progress}%`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="h-2 overflow-hidden rounded-full bg-[#e7eeeb]"
                role="progressbar"
              >
                <span
                  className="block h-full rounded-full bg-[#087c6b] transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="mt-1 block text-left text-[10px] font-semibold text-[#00655c]" dir="ltr">
                {progress}%
              </span>
            </div>
          ) : null}
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-5">
          <aside className="rounded-xl border border-[#cbd8d4] bg-white p-3.5 sm:p-4" aria-label="عناصر المرحلة">
            <h2 className="mb-3 text-sm font-semibold text-[#202724]">عناصر المرحلة</h2>
            <nav className="flex flex-col gap-1.5" aria-label="أقسام المرحلة">
              <StageSectionLink
                onClick={() => setActiveSection("content")}
                icon="content"
                title={`1. المحتوى (${stage.totalLessons} ${stage.totalLessons === 1 ? "فصل" : "فصول"})`}
                value={`${completedLessons}/${stage.totalLessons}`}
                active={activeSection === "content"}
              />
              <StageSectionLink
                onClick={() => setActiveSection("tasks")}
                icon="quiz"
                title={`2. المهام الأدائية${isStageQuizLoading ? "" : ` (${performanceTasks.length ? 1 : 0})`}`}
                value={isStageQuizLoading ? <LoadingDots label="جارٍ تحميل عدد المهام الأدائية" /> : stageExamStatus ?? `${performanceTasks.length && stageExamPassed ? 1 : 0}/${performanceTasks.length ? 1 : 0}`}
                active={activeSection === "tasks"}
              />
              <StageSectionLink
                onClick={() => setActiveSection("assessments")}
                icon="assessment"
                title={`3. التقويمات${isStageQuizLoading ? "" : ` (${stageAssessments.length ? 1 : 0})`}`}
                value={isStageQuizLoading ? <LoadingDots label="جارٍ تحميل عدد التقويمات" /> : stageExamStatus ?? `${stageAssessments.length && stageExamPassed ? 1 : 0}/${stageAssessments.length ? 1 : 0}`}
                active={activeSection === "assessments"}
              />
            </nav>
          </aside>

          <main className="min-w-0">
            {activeSection === "content" ? (
              <section id="lesson-list" aria-labelledby="lesson-list-title" className="scroll-mt-24">
                <h2 id="lesson-list-title" className="sr-only">محتوى المرحلة</h2>
              {stage.contentItems.length ? (
                <ul className="flex flex-col gap-4">
                  {stage.contentItems.map((item) => item.kind === "lesson" ? (
                    <LessonCard
                      key={`lesson-${item.lesson.id}`}
                      courseSlug={course.slug}
                      courseTitle={course.title}
                      stage={stage}
                      lesson={item.lesson}
                      quizHref={`${courseLessonPerformanceTaskHref(course.slug, item.lesson.id)}?${new URLSearchParams({
                        stage: stage.title,
                        returnTo: lessonQuizReturn,
                        ...(item.lesson.isPassed ? { review: "1" } : {}),
                      }).toString()}`}
                    />
                  ) : (
                    <StandaloneStageQuizCard
                      key={`exam-${item.exam.id}`}
                      courseSlug={course.slug}
                      stage={stage}
                      exam={item.exam}
                      returnTo={stageHref}
                    />
                  ))}
                </ul>
              ) : (
                <div className="rounded-xl border border-[#cbd8d4] bg-white p-6 text-sm text-[#69726f]">
                  لا يوجد محتوى منشور في هذه المرحلة حتى الآن.
                </div>
              )}
              </section>
            ) : null}

            {activeSection === "tasks" ? <section
              id="lesson-quizzes"
              aria-labelledby="lesson-quizzes-title"
              className="scroll-mt-24"
            >
              <h2 id="lesson-quizzes-title" className="sr-only">
                المهام الأدائية
              </h2>
              {stage.exam?.isLocked ? <LockedAction /> : performanceTasks.length ? (
                <div className="flex min-h-[120px] flex-col justify-between gap-4 rounded-xl border border-[#cbd8d4] bg-white p-4 sm:flex-row sm:items-center sm:px-5">
                  <span className="flex min-w-0 items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#fff0c7] text-[#9a6a00]">
                      {stageExamPassed ? <Check aria-hidden="true" className="size-4" /> : stageExamPending ? <Hourglass aria-hidden="true" className="size-4" /> : <ClipboardCheck aria-hidden="true" className="size-4" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs text-[#69726f]">مهمة أدائية · {performanceTasks.length} متطلبات</span>
                      <span className="mt-1 block break-words text-sm font-semibold text-[#202724]">أنواع الإجابة: {Array.from(new Set(performanceTasks.map((question) => examQuestionTypeLabel(question.type)))).join("، ")}</span>
                    </span>
                  </span>
                  <Link
                    href={`/products/courses/${encodeURIComponent(course.slug)}/performance-tasks/${stage.id}?${new URLSearchParams({ stage: stage.title, returnTo: stageHref, ...(stageExamPassed ? { review: "1" } : {}) }).toString()}`}
                    className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 self-start rounded-md border border-[#bdcfca] px-3 text-[11px] font-semibold text-[#00655c] hover:bg-[#eff6f3] sm:self-auto"
                  >
                    <ClipboardCheck aria-hidden="true" className="size-3.5" />
                    {stageExamPassed ? "مراجعة المهمة" : stageExamPending ? "قيد المراجعة" : stageExamRejected ? "تعديل المهمة" : "ابدأ المهمة"}
                  </Link>
                </div>
              ) : (
                  <p className="rounded-xl border border-[#cbd8d4] bg-white p-4 text-xs text-[#69726f]">
                  {isStageQuizLoading ? <BookLoader size="sm" label="جارٍ تحميل مهام المرحلة" /> : "لا توجد مهام أدائية منشورة في هذه المرحلة."}
                </p>
              )}
            </section> : null}

            {activeSection === "assessments" ? <section
              id="stage-assessment"
              aria-labelledby="stage-assessment-title"
              className="scroll-mt-24"
            >
              <h2 id="stage-assessment-title" className="sr-only">
                تقويمات المرحلة
              </h2>
              {stage.exam?.isLocked ? <LockedAction /> : stageAssessments.length ? (
                <div className="flex min-h-[120px] flex-col justify-between gap-4 rounded-xl border border-[#cbd8d4] bg-white p-4 sm:flex-row sm:items-center sm:px-5">
                  <span className="flex min-w-0 items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e6f4f0] text-[#00655c]">
                      {stageExamPassed ? <Check aria-hidden="true" className="size-4" /> : stageExamPending ? <Hourglass aria-hidden="true" className="size-4" /> : <ClipboardCheck aria-hidden="true" className="size-4" />}
                    </span>
                    <span className="min-w-0 text-right">
                      <span className="block text-xs text-[#69726f]">تقويم المرحلة · {stageAssessments.length} أسئلة</span>
                      <span className="mt-1 block text-sm font-semibold leading-6 text-[#202724]">الأنواع: {Array.from(new Set(stageAssessments.map((question) => examQuestionTypeLabel(question.type)))).join("، ")}</span>
                    </span>
                  </span>
                  <Link
                    href={`/products/courses/${encodeURIComponent(course.slug)}/assessments/${stage.id}?${new URLSearchParams({
                      stage: stage.title,
                      returnTo: stageHref,
                      ...(stageExamPassed ? { review: "1" } : {}),
                    }).toString()}`}
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#00655c] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#00554e]"
                  >
                    <ClipboardCheck aria-hidden="true" className="size-3.5" />
                    {stageExamPassed ? "مراجعة التقييم" : stageExamPending ? "قيد المراجعة" : stageExamRejected ? "إعادة التقييم" : "ابدأ التقييم"}
                  </Link>
                </div>
              ) : (
                <p className="rounded-xl border border-[#cbd8d4] bg-white p-4 text-xs text-[#69726f]">
                  {isStageQuizLoading ? <BookLoader size="sm" label="جارٍ تحميل تقويمات المرحلة" /> : "لا توجد تقويمات منشورة لهذه المرحلة."}
                </p>
              )}
            </section> : null}
          </main>
        </div>
      </div>
    </div>
  );
}

function StageSectionLink({
  onClick,
  icon,
  title,
  value,
  active = false,
}: {
  onClick: () => void;
  icon: "content" | "quiz" | "assessment";
  title: string;
  value: React.ReactNode;
  active?: boolean;
}) {
  const Icon = icon === "content" ? BookOpen : icon === "quiz" ? FileText : ClipboardCheck;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2.5 text-right text-xs transition-colors sm:text-sm ${
        active ? "bg-[#eff6f3] text-[#00655c]" : "text-[#343d3a] hover:bg-[#f4f8f6]"
      }`}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
      <span className="shrink-0 font-semibold text-[#00655c]" dir="ltr">{value}</span>
    </button>
  );
}

function LessonCard({
  courseSlug,
  courseTitle,
  stage,
  lesson,
  quizHref,
}: {
  courseSlug: string;
  courseTitle: string;
  stage: CourseStage;
  lesson: CourseLesson;
  quizHref: string;
}) {
  const preview = useCoursePreview();
  const complete = lesson.isCompleted || lesson.isPassed;
  const canOpen = !lesson.isLocked && (lesson.type === "text" || Boolean(lesson.fileUrl));
  const href = `/${preview ?? "student"}/courses/${encodeURIComponent(courseSlug)}/stages/${stage.id}/lessons/${lesson.id}`;

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-[#cbd8d4] bg-white p-3 sm:min-h-[120px] sm:flex-row sm:items-center sm:gap-4 sm:px-4 sm:py-4">
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
        lesson.type === "video" ? "bg-[#e0f3ed] text-[#008075]" :
        lesson.type === "audio" ? "bg-[#fff0c7] text-[#aa7800]" :
        lesson.type === "file" ? "bg-[#fde1d9] text-[#a85a41]" : "bg-[#edf4f1] text-[#47655d]"
      }`}>
        <LessonTypeIcon type={lesson.type} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-medium text-[#62716c]">{lesson.typeLabel}</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            complete ? "bg-[#d6f4e7] text-[#087c55]" : "bg-[#edf2ef] text-[#66716d]"
          }`}>
            {complete ? "تم" : lesson.isLocked ? "مقفل" : "غير مكتمل"}
          </span>
        </div>
        <h3 className="break-words text-sm font-semibold leading-6 text-[#202724]">{lesson.title}</h3>
        {lesson.subtitle ? (
          <p className="mt-0.5 text-[11px] leading-5 text-[#69726f]">{lesson.subtitle}</p>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-center">
        {lesson.isLocked ? <LockedAction /> : canOpen ? (
          <Link href={href} aria-label={`${lessonActionLabel(lesson.type)}: ${lesson.title}`} className="inline-flex h-8 min-w-[57px] items-center justify-center gap-1.5 rounded-lg border border-[#cbd8d4] bg-[#f3f7f5] px-2.5 text-[11px] font-medium text-[#00655c] transition-colors hover:bg-[#e4f0eb]">
            {lessonActionLabel(lesson.type)}
          </Link>
        ) : (
          <span className="inline-flex h-8 items-center rounded-lg border border-[#e1e7e4] bg-[#f7f9f8] px-2.5 text-[11px] text-[#7a8581]">لا يوجد محتوى متاح</span>
        )}
        {lesson.hasQuiz ? lesson.isLocked ? <LockedAction /> : (
          <Link href={quizHref} className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[#087c6b] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#00655c]">
            <ClipboardCheck aria-hidden="true" className="size-3.5" />
            {lesson.isPassed ? "مراجعة الاختبار" : "الاختبار"}
          </Link>
        ) : null}
      </div>

      <span className="sr-only">المساق: {courseTitle}</span>
    </li>
  );
}

function StandaloneStageQuizCard({
  courseSlug,
  stage,
  exam,
  returnTo,
}: {
  courseSlug: string;
  stage: CourseStage;
  exam: CourseStage["contentExams"][number];
  returnTo: string;
}) {
  const statusLabel = exam.statusLabel ?? (exam.needsReview ? "قيد المراجعة" : exam.isPassed ? "مكتمل" : exam.isLocked ? "مقفل" : "غير مكتمل");
  const href = `/products/courses/${encodeURIComponent(courseSlug)}/assessments/${stage.id}?${new URLSearchParams({
    kind: "content",
    quizId: String(exam.id),
    stage: stage.title,
    returnTo,
    ...(exam.isPassed ? { review: "1" } : {}),
  }).toString()}`;

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-[#cbd8d4] bg-white p-3 sm:min-h-[120px] sm:flex-row sm:items-center sm:gap-4 sm:px-4 sm:py-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e6f4f0] text-[#00655c]">
        {exam.isPassed ? <Check aria-hidden="true" className="size-[18px]" /> : <ClipboardCheck aria-hidden="true" className="size-[18px]" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-medium text-[#62716c]">اختبار مستقل</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${exam.isPassed ? "bg-[#d6f4e7] text-[#087c55]" : "bg-[#edf2ef] text-[#66716d]"}`}>
            {statusLabel}
          </span>
        </div>
        <h3 className="break-words text-sm font-semibold leading-6 text-[#202724]">{exam.title}</h3>
        <p className="mt-0.5 text-[11px] leading-5 text-[#69726f]">اختبار منشور ضمن محتوى المرحلة دون درس مرتبط به.</p>
      </div>
      {exam.isLocked ? <LockedAction /> : (
        <Link href={href} className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#087c6b] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#00655c]">
          <ClipboardCheck aria-hidden="true" className="size-3.5" />
          {exam.isPassed ? "مراجعة الاختبار" : exam.needsReview ? "قيد المراجعة" : "ابدأ الاختبار"}
        </Link>
      )}
    </li>
  );
}

function LockedAction() {
  return (
    <span className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-[#e1e7e4] bg-[#f6f8f7] px-2.5 text-[11px] text-[#8a9490] sm:self-center">
      <LockKeyhole aria-hidden="true" className="size-3.5" />
      مغلق
    </span>
  );
}
