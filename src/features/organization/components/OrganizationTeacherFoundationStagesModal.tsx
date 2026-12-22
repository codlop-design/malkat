"use client";

import { AlertCircle, ChevronDown, Eye, LockKeyhole, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import BookLoader from "@/src/components/BookLoader";
import {
  getOrganizationTeacherFoundationError,
  getOrganizationTeacherFoundationStages,
} from "@/src/features/organization/api/teacherFoundationClient";
import type {
  OrganizationTeacherFoundationStageExam,
  OrganizationTeacherFoundationStageItem,
  OrganizationTeacherFoundationStagesData,
} from "@/src/features/organization/types/teacherFoundation";

type ModalState =
  | { status: "loading" }
  | { status: "success"; data: OrganizationTeacherFoundationStagesData }
  | { status: "error"; message: string };

function resolveStageStatus(stage: OrganizationTeacherFoundationStageItem): string {
  if (stage.status) return stage.status;
  if (stage.is_completed) return "completed";
  if ((stage.progress_percentage ?? 0) > 0) return "in_progress";
  return "not_started";
}

function stageStatusBadge(status: string) {
  switch (status) {
    case "completed":
      return { label: "مكتملة", className: "bg-[#d3f7e8] text-[#006b4f]" };
    case "in_progress":
    case "active":
      return { label: "قيد التقدم", className: "bg-[#d9f2ee] text-[#00655c]" };
    case "pending":
      return { label: "قيد المراجعة", className: "bg-[#ffe8c2] text-[#8f5400]" };
    case "rejected":
      return { label: "مرفوضة", className: "bg-[#fde8e6] text-[#a23e36]" };
    case "locked":
      return { label: "مغلقة", className: "bg-[#edf1ef] text-[#66716e]" };
    case "not_started":
      return { label: "لم تبدأ", className: "bg-[#edf1ef] text-[#66716e]" };
    default:
      return { label: status, className: "bg-[#edf1ef] text-[#66716e]" };
  }
}

function examTypeLabel(exam: OrganizationTeacherFoundationStageExam) {
  const kind = exam.exam_type ?? exam.type ?? "";
  switch (kind) {
    case "lesson":
    case "lesson_quiz":
      return "اختبار درس";
    case "content":
    case "content_quiz":
      return "اختبار محتوى";
    case "stage":
    case "stage_exam":
      return exam.category === "performance_task" ? "مهمة أدائية" : "اختبار مرحلة";
    case "performance_task":
      return "مهمة أدائية";
    case "assessment":
      return "تقويم";
    case "final":
    case "final_exam":
      return "الاختبار النهائي";
    default:
      return exam.category_label || kind || "اختبار";
  }
}

function examStatusBadge(status: string) {
  switch (status) {
    case "passed":
      return { label: "ناجح", className: "bg-[#d3f7e8] text-[#006b4f]" };
    case "failed":
    case "rejected":
      return { label: "راسب / مرفوض", className: "bg-[#fde8e6] text-[#a23e36]" };
    case "pending":
      return { label: "قيد المراجعة", className: "bg-[#ffe8c2] text-[#8f5400]" };
    case "not_started":
      return { label: "لم يبدأ", className: "bg-[#edf1ef] text-[#66716e]" };
    default:
      return { label: status, className: "bg-[#edf1ef] text-[#66716e]" };
  }
}

export default function OrganizationTeacherFoundationStagesModal({
  teacherSlug,
  teacherName,
  onClose,
}: {
  teacherSlug: string;
  teacherName: string;
  onClose: () => void;
}) {
  const [state, setState] = useState<ModalState>({ status: "loading" });
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>({});
  const [retry, setRetry] = useState(0);

  const loadStages = useCallback(
    (signal?: AbortSignal) => {
      setState({ status: "loading" });
      void getOrganizationTeacherFoundationStages(teacherSlug, signal)
        .then((data) => {
          if (!signal?.aborted) setState({ status: "success", data });
        })
        .catch((error: unknown) => {
          if (!signal?.aborted) {
            setState({
              status: "error",
              message: getOrganizationTeacherFoundationError(
                error,
                "تعذر تحميل مراحل مسار التأسيس للمعلم.",
              ).message,
            });
          }
        });
    },
    [teacherSlug],
  );

  useEffect(() => {
    const controller = new AbortController();
    loadStages(controller.signal);
    return () => controller.abort();
  }, [loadStages, retry]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-3 sm:p-5"
      dir="rtl"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="teacher-stages-modal-title"
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#d7e1de] bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-[#e5ebe9] px-5 py-4">
          <div className="min-w-0">
            <h2
              id="teacher-stages-modal-title"
              className="truncate text-lg font-bold text-[#181d1c]"
            >
              مراحل واختبارات التأسيس — {teacherName}
            </h2>
            <p className="mt-0.5 truncate text-xs text-[#687371]">
              متابعة تقدم المعلم في البرامج التأسيسية
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#53605d] hover:bg-[#f0f5f2]"
          >
            <X size={18} aria-hidden />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#f7faf9] p-4 sm:p-6">
          {state.status === "loading" ? (
            <div className="flex min-h-60 items-center justify-center">
              <BookLoader label="جارٍ تحميل مراحل المعلم" />
            </div>
          ) : state.status === "error" ? (
            <div
              role="alert"
              className="flex min-h-60 flex-col items-center justify-center gap-3 text-center"
            >
              <AlertCircle className="size-9 text-[#a23e36]" aria-hidden />
              <p className="max-w-md text-sm text-[#8b3830]">{state.message}</p>
              <button
                type="button"
                onClick={() => setRetry((n) => n + 1)}
                className="rounded-lg border border-[#bdc9c6] bg-white px-4 py-2 text-xs font-semibold text-[#00655c]"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#dce6e2] bg-white p-3.5 text-center">
                  <p className="text-xs text-[#687371]">نسبة الإنجاز</p>
                  <p className="mt-1 text-lg font-bold text-[#00655c]">
                    {state.data.summary.progress_percentage}%
                  </p>
                </div>
                <div className="rounded-xl border border-[#dce6e2] bg-white p-3.5 text-center">
                  <p className="text-xs text-[#687371]">المراحل المكتملة</p>
                  <p className="mt-1 text-lg font-bold text-[#181d1c]">
                    {(() => {
                      const regularStages = state.data.courses
                        .flatMap((c) => c.stages)
                        .filter((s) => !s.is_final_stage);
                      const completed = regularStages.filter(
                        (s) => resolveStageStatus(s) === "completed",
                      ).length;
                      return `${completed} / ${regularStages.length}`;
                    })()}
                  </p>
                </div>
                <div className="rounded-xl border border-[#dce6e2] bg-white p-3.5 text-center">
                  <p className="text-xs text-[#687371]">الاختبارات المكتملة</p>
                  <p className="mt-1 text-lg font-bold text-[#181d1c]">
                    {state.data.summary.completed_exams} /{" "}
                    {state.data.summary.total_exams}
                  </p>
                </div>
                <div className="rounded-xl border border-[#dce6e2] bg-white p-3.5 text-center">
                  <p className="text-xs text-[#687371]">بانتظار المراجعة</p>
                  <p className="mt-1 text-lg font-bold text-[#8f5400]">
                    {state.data.summary.pending_review_count}
                  </p>
                </div>
              </div>

              {state.data.courses.length === 0 ? (
                <div className="rounded-xl border border-[#dce6e2] bg-white p-8 text-center text-sm text-[#687371]">
                  لا توجد برامج تأسيس مسندة لهذا المعلم.
                </div>
              ) : (
                state.data.courses.map((course) => (
                  <div
                    key={course.slug}
                    className="space-y-3 rounded-2xl border border-[#d7e1de] bg-white p-4 sm:p-5"
                  >
                    <h3 className="text-base font-bold text-[#181d1c]">
                      {course.title}
                    </h3>
                    <div className="space-y-3">
                      {course.stages.map((stage) => {
                        const stageId = stage.id ?? stage.stage_id ?? "final";
                        const stageKey = `${course.slug}-${stage.stage_number}-${stageId}`;
                        const isStageOpen = Boolean(expandedStages[stageKey]);
                        const stageStatus = resolveStageStatus(stage);
                        const stageBadge = stageStatusBadge(stageStatus);
                        return (
                          <div
                            key={stageKey}
                            className="overflow-hidden rounded-xl border border-[#e3ebe8] bg-[#fafcfb]"
                          >
                            <button
                              type="button"
                              aria-expanded={isStageOpen}
                              onClick={() =>
                                setExpandedStages((prev) => ({
                                  ...prev,
                                  [stageKey]: !prev[stageKey],
                                }))
                              }
                              className="flex w-full flex-wrap items-center justify-between gap-2 p-3.5 text-right transition hover:bg-[#f0f5f2]"
                            >
                              <div className="flex items-center gap-2">
                                {stageStatus === "locked" ? (
                                  <LockKeyhole
                                    size={15}
                                    className="text-[#66716e]"
                                    aria-hidden
                                  />
                                ) : null}
                                <span className="text-sm font-bold text-[#181d1c]">
                                  {stage.is_final_stage
                                    ? stage.title
                                    : `${stage.stage_number}. ${stage.title}`}
                                </span>
                                <span className="text-xs font-normal text-[#687371]">
                                  ({stage.exams.length}{" "}
                                  {stage.exams.length === 1
                                    ? "اختبار"
                                    : "اختبارات"}
                                  )
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${stageBadge.className}`}
                                >
                                  {stageBadge.label}
                                </span>
                                <ChevronDown
                                  size={16}
                                  aria-hidden
                                  className={`text-[#53605d] transition-transform duration-200 ${
                                    isStageOpen ? "rotate-180" : ""
                                  }`}
                                />
                              </div>
                            </button>

                            {isStageOpen ? (
                              <div className="space-y-2 border-t border-[#e8efec] bg-white p-3">
                                {stage.exams.length === 0 ? (
                                  <p className="py-1 text-center text-xs text-[#687371]">
                                    لا توجد اختبارات في هذه المرحلة.
                                  </p>
                                ) : (
                                  stage.exams.map((exam, examIdx) => {
                                    const eBadge = examStatusBadge(exam.status);
                                    const kindLabel = examTypeLabel(exam);
                                    return (
                                      <div
                                        key={`${exam.exam_type ?? exam.type ?? "exam"}-${exam.quiz_id}-${exam.lesson_id ?? examIdx}`}
                                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#e8efec] bg-[#fafcfb] px-3 py-2 text-xs"
                                      >
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="font-semibold text-[#181d1c]">
                                            {exam.title || kindLabel}
                                          </span>
                                          <span className="rounded-full bg-[#e9f5f2] px-2 py-0.5 text-[11px] font-semibold text-[#00655c]">
                                            {kindLabel}
                                          </span>
                                          <span
                                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${eBadge.className}`}
                                          >
                                            {exam.status_label || eBadge.label}
                                          </span>
                                          {exam.score !== null ? (
                                            <span className="font-bold text-[#00655c]">
                                              الدرجة: {exam.score}%
                                            </span>
                                          ) : null}
                                        </div>
                                        {exam.attempt_slug ? (
                                          <Link
                                            href={`/organization/teacher-foundation/corrections/${encodeURIComponent(exam.attempt_slug)}`}
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] px-2.5 py-1 text-[11px] font-semibold text-[#00655c] hover:bg-[#e4efec]"
                                          >
                                            <Eye size={12} aria-hidden />
                                            <span>عرض التسليم</span>
                                          </Link>
                                        ) : null}
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                      {course.final_exam ? (() => {
                        const finalBadge = examStatusBadge(course.final_exam.status);
                        return (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#cde0db] bg-[#f4faf8] px-4 py-3 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-[#181d1c]">
                                {course.final_exam.title || "الاختبار النهائي"}
                              </span>
                              <span className="rounded-full bg-[#e9f5f2] px-2 py-0.5 text-[11px] font-semibold text-[#00655c]">
                                الاختبار النهائي
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${finalBadge.className}`}
                              >
                                {course.final_exam.status_label || finalBadge.label}
                              </span>
                              {course.final_exam.score !== null ? (
                                <span className="font-bold text-[#00655c]">
                                  الدرجة: {course.final_exam.score}%
                                </span>
                              ) : null}
                            </div>
                            {course.final_exam.attempt_slug ? (
                              <Link
                                href={`/organization/teacher-foundation/corrections/${encodeURIComponent(course.final_exam.attempt_slug)}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#bdc9c6] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#00655c] hover:bg-[#e4efec]"
                              >
                                <Eye size={12} aria-hidden />
                                <span>عرض التسليم</span>
                              </Link>
                            ) : null}
                          </div>
                        );
                      })() : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
