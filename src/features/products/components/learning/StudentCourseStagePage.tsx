"use client";

import { useCoursePreview } from "./CoursePreview";
import { getStageExamCategories } from "../../api/getCourseQuizClient";
import Link from "next/link";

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
      if (window.location.hash === "#stage-tasks") setActiveSection("tasks");
      if (window.location.hash === "#stage-assessment") setActiveSection("assessments");
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const [resolved, setResolved] = useState<{
    stage: CourseStage;
    exams: CourseStage["stageExams"];
    failed: boolean;
  } | null>(null);
  const [retry, setRetry] = useState(0);
  const needsCategories = stage.stageExams.some(exam => !exam.isLocked && !exam.categories.length);
  useEffect(() => {
    if (!needsCategories) return;
    const controller = new AbortController();
    const { signal } = controller;
    void Promise.allSettled(stage.stageExams.map(async exam => {
      if (exam.categories.length || exam.isLocked) return exam;
      const categories = await getStageExamCategories(course.slug, stage.id, exam.id, signal);
      return { ...exam, categories };
    })).then(results => {
      if (signal.aborted) return;
      setResolved({
        stage,
        exams: results.flatMap(result => result.status === "fulfilled" ? [result.value] : []),
        failed: results.some(result => result.status === "rejected"),
      });
    });
    return () => controller.abort();
  }, [course.slug, stage, needsCategories, retry]);

  const current = resolved?.stage === stage ? resolved : null;
  const loading = needsCategories && !current;
  const exams = current?.exams ?? stage.stageExams;
  // Locked summaries may omit categories until their prerequisites are met.
  const performanceTasks = exams.filter(exam =>
    exam.categories.includes("performance_task") ||
    (exam.isLocked && exam.categories.length === 0)
  );
  const stageAssessments = exams.filter(exam => exam.categories.includes("assessment"));
  const isTask = activeSection === "tasks";
  const visibleExams = isTask ? performanceTasks : stageAssessments;
  const progressLabel = (items: CourseStage["stageExams"]) =>
    loading || current?.failed ? "..." : `${items.filter(exam => exam.isPassed).length}/${items.length}`;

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
                title="2. المهام الأدائية"
                value={progressLabel(performanceTasks)}
                active={activeSection === "tasks"}
              />
              <StageSectionLink
                onClick={() => setActiveSection("assessments")}
                icon="assessment"
                title="3. التقويمات"
                value={progressLabel(stageAssessments)}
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

            {activeSection !== "content" && (
              <section className="space-y-4" aria-label={isTask ? "المهام الأدائية" : "التقويمات"}>
                {loading && (
                  <div role="status" aria-label="جاري تحميل اختبارات المرحلة" className="flex justify-center py-5">
                    <span className="size-3 animate-pulse rounded-full bg-[#087c6b]" />
                    <span className="mx-2 size-3 animate-pulse rounded-full bg-[#087c6b] [animation-delay:150ms]" />
                    <span className="size-3 animate-pulse rounded-full bg-[#087c6b] [animation-delay:300ms]" />
                  </div>
                )}
                {current?.failed && (
                  <p role="alert" className="text-sm">
                    تعذّر تحميل بعض الاختبارات.{" "}
                    <button type="button" className="text-[#00655c] underline" onClick={() => {
                      setResolved(null);
                      setRetry(value => value + 1);
                    }}>إعادة المحاولة</button>
                  </p>
                )}
                {!loading && !current?.failed && visibleExams.length === 0 && (
                  <p className="rounded-xl border border-[#cbd8d4] bg-white p-4 text-sm text-[#69726f]">
                    {isTask ? "لا توجد مهام أدائية في هذه المرحلة." : "لا توجد تقويمات في هذه المرحلة."}
                  </p>
                )}
                {visibleExams.map(exam => {
                  const pending = !exam.isPassed && (exam.needsReview || exam.status === "pending");
                  const Icon = exam.isPassed ? Check : pending ? Hourglass : ClipboardCheck;
                  const query = new URLSearchParams({
                    quizId: String(exam.id),
                    ...(exam.categories.length === 1 ? { category: exam.categories[0] } : {}),
                    stage: stage.title,
                    returnTo: stageHref + (isTask ? "#stage-tasks" : "#stage-assessment"),
                  });
                  const path = isTask ? "performance-tasks" : "assessments";
                  const label = hideStageProgress
                    ? isTask ? "عرض المهمة" : "عرض التقويم"
                    : exam.isPassed ? "عرض النتيجة" : pending ? "قيد المراجعة"
                    : exam.status === "rejected" ? "إعادة المحاولة" : isTask ? "ابدأ المهمة" : "ابدأ التقويم";
                  return (
                    <article key={exam.id} className="flex min-h-28 flex-wrap items-center justify-between gap-4 rounded-xl border border-[#cbd8d4] bg-white p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#fff1c5] text-[#946200]">
                          <Icon size={18} aria-hidden />
                        </span>
                        <div>
                          <p className="text-xs text-[#53605d]">{exam.statusLabel || (isTask ? "مهمة أدائية" : "تقويم")}</p>
                          <h3 className="mt-1 text-sm font-semibold">{exam.title}</h3>
                        </div>
                      </div>
                      {exam.isLocked ? <LockedAction /> : (
                        <Link className="rounded-lg border border-[#bdc9c6] px-3 py-2 text-xs font-semibold text-[#00655c] hover:bg-[#eef6f4]"
                          href={`/products/courses/${encodeURIComponent(course.slug)}/${path}/${stage.id}?${query}`}>
                          {label}
                        </Link>
                      )}
                    </article>
                  );
                })}
              </section>
            )}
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
  const preview = useCoursePreview();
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
          {preview ? "عرض الاختبار" : exam.isPassed ? "مراجعة الاختبار" : exam.needsReview ? "قيد المراجعة" : "ابدأ الاختبار"}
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
