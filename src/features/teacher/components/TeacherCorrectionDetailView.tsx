"use client";

import {
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  FileText,
  UserCheck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";

import { submitTeacherCorrection } from "@/src/features/teacher/api/correctionsClient";
import {
  formatTeacherDateTime,
  getCorrectionStatusBadge,
  SUBMISSION_TYPE_LABELS,
  TEMPLATE_TYPE_LABELS,
} from "@/src/features/teacher/components/correctionLabels";
import type {
  TeacherCorrectionItem,
  TeacherCorrectionQuestion,
  TeacherCorrectionSubmitQuestion,
  TeacherQualificationStatus,
} from "@/src/features/teacher/types";
import { cn } from "@/src/lib/utils";

type TeacherCorrectionDetailViewProps = {
  item: TeacherCorrectionItem;
  qualificationStatus: TeacherQualificationStatus | null;
};

type QuestionDraft = {
  is_correct: boolean;
  admin_comment: string;
};

function renderSubmissionMedia(question: TeacherCorrectionQuestion) {
  if (!question.file) return null;

  const type = question.type;
  const lowerUrl = question.file.toLowerCase();

  if (
    type === "image" ||
    /\.(png|jpe?g|webp|gif)(\?|$)/i.test(lowerUrl)
  ) {
    return (
      <div className="mt-3 overflow-hidden rounded-2xl border border-[#E5EFED] bg-white p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={question.file}
          alt="تسليم الطالب"
          className="max-h-96 w-full rounded-xl object-contain"
        />
      </div>
    );
  }

  if (type === "video" || /\.(mp4|mov|avi|webm)(\?|$)/i.test(lowerUrl)) {
    return (
      <div className="mt-3 overflow-hidden rounded-2xl border border-[#E5EFED] bg-black">
        <video
          controls
          preload="metadata"
          src={question.file}
          className="max-h-96 w-full"
        />
      </div>
    );
  }

  if (type === "audio" || /\.(mp3|wav|ogg|m4a)(\?|$)/i.test(lowerUrl)) {
    return (
      <div className="mt-3 rounded-2xl border border-[#E5EFED] bg-white p-3">
        <audio controls src={question.file} className="w-full" />
      </div>
    );
  }

  return (
    <div className="mt-3">
      <a
        href={question.file}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-xl border border-[#D5E3E0] bg-white px-4 py-2.5 text-xs font-bold text-primary transition hover:border-primary hover:bg-[#F1F8F7]"
      >
        <FileText className="size-4" aria-hidden />
        <span>عرض / تحميل الملف المرفق</span>
        <ExternalLink className="size-3.5" aria-hidden />
      </a>
    </div>
  );
}

export default function TeacherCorrectionDetailView({
  item: initialItem,
  qualificationStatus,
}: TeacherCorrectionDetailViewProps) {
  const router = useRouter();
  const [item, setItem] = useState<TeacherCorrectionItem>(initialItem);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [drafts, setDrafts] = useState<Record<number, QuestionDraft>>(() => {
    const initial: Record<number, QuestionDraft> = {};
    for (const q of initialItem.questions ?? []) {
      initial[q.question_id] = {
        is_correct: q.is_correct,
        admin_comment: q.admin_comment ?? "",
      };
    }
    return initial;
  });

  const isQualified =
    qualificationStatus === "accepted" || qualificationStatus === "approved";
  const badge = getCorrectionStatusBadge(
    item.needs_review,
    item.passed,
    item.status,
  );
  const canSubmitReview = item.needs_review && isQualified;
  const submittedLabel = formatTeacherDateTime(item.submitted_at);
  const reviewedLabel = formatTeacherDateTime(item.reviewed_at);
  const questions = item.questions ?? [];

  function updateDraft(
    questionId: number,
    patch: Partial<QuestionDraft>,
  ) {
    setDrafts((prev) => ({
      ...prev,
      [questionId]: {
        is_correct: prev[questionId]?.is_correct ?? false,
        admin_comment: prev[questionId]?.admin_comment ?? "",
        ...patch,
      },
    }));
  }

  async function handleSubmitReview(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmitReview || isSubmitting || questions.length === 0) return;

    const payload: TeacherCorrectionSubmitQuestion[] = questions.map((q) => {
      const draft = drafts[q.question_id];
      return {
        question_id: q.question_id,
        is_correct: draft ? draft.is_correct : q.is_correct,
        admin_comment: draft?.admin_comment.trim() || null,
      };
    });

    setIsSubmitting(true);
    const result = await submitTeacherCorrection(item.slug, payload);
    setIsSubmitting(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    if (result.item) {
      setItem(result.item);
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link
          href="/teacher/corrections"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E3E0] bg-white px-4 py-2 text-xs font-bold text-[#171717] transition hover:border-primary hover:text-primary"
        >
          <ArrowRight className="size-3.5" aria-hidden />
          <span>العودة لقائمة التسليمات</span>
        </Link>
      </div>

      <div className="rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#E8F6F4] px-3 py-0.5 text-xs font-bold text-primary">
                {SUBMISSION_TYPE_LABELS[item.submission_type] ??
                  item.submission_type}
              </span>
              <span className="rounded-full bg-[#F3F6F5] px-3 py-0.5 text-xs font-semibold text-[#4B5563]">
                {TEMPLATE_TYPE_LABELS[item.template_type] ??
                  item.template_type}
              </span>
              <span
                className={cn(
                  "rounded-full px-3 py-0.5 text-xs font-bold",
                  badge.pill,
                )}
              >
                {item.status_label}
              </span>
            </div>

            <h1 className="mt-2.5 text-2xl font-bold text-[#171717]">
              {item.title}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B7280]">
              {item.student ? (
                <span>
                  الطالب:{" "}
                  <Link
                    href={`/teacher/students/${item.student.slug}`}
                    className="font-bold text-primary hover:underline"
                  >
                    {item.student.name}
                  </Link>
                </span>
              ) : null}
              {item.stage_title ? (
                <span>
                  المرحلة:{" "}
                  <strong className="text-[#171717]">{item.stage_title}</strong>
                </span>
              ) : null}
              {submittedLabel ? <span>تاريخ التسليم: {submittedLabel}</span> : null}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8F1EF] bg-[#FAFDFC] px-4 py-3 text-center">
            <p className="text-[11px] font-semibold text-[#6B7280]">
              النتيجة الحالية
            </p>
            <p className="mt-0.5 text-xl font-extrabold text-[#171717]">
              {item.score}%
            </p>
            <p className="text-[11px] text-[#6B7280]">
              ({item.correct_answers} / {item.total_questions})
            </p>
          </div>
        </div>

        {item.reviewed_by_name ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
            <UserCheck className="size-4 text-emerald-700" aria-hidden />
            <span>
              تم التصحيح بواسطة: <strong>{item.reviewed_by_name}</strong>
            </span>
            {reviewedLabel ? (
              <span className="text-emerald-700">({reviewedLabel})</span>
            ) : null}
          </div>
        ) : null}

        {!isQualified && item.needs_review ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <Award className="size-4 shrink-0 text-amber-600" aria-hidden />
              <span>
                لا يمكنك اعتماد التصحيح قبل اعتماد مسار تأهيل المعلم من الإدارة.
              </span>
            </div>
            <Link
              href="/teacher/qualification"
              className="shrink-0 rounded-full bg-white px-3.5 py-1.5 font-bold ring-1 ring-amber-300"
            >
              مسار التأهيل
            </Link>
          </div>
        ) : null}
      </div>

      <form onSubmit={handleSubmitReview} className="flex flex-col gap-4">
        {questions.map((question, index) => {
          const draft = drafts[question.question_id] ?? {
            is_correct: question.is_correct,
            admin_comment: question.admin_comment ?? "",
          };
          const showReviewControls =
            canSubmitReview && question.needs_review;

          return (
            <div
              key={question.question_id}
              className="rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF4F3] pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-full bg-[#E8F6F4] text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                  <span className="text-xs font-bold text-[#4B5563]">
                    {question.type_label}
                  </span>
                </div>

                {!question.needs_review ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold",
                      question.is_correct
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800",
                    )}
                  >
                    {question.is_correct ? (
                      <CheckCircle2 className="size-3.5" aria-hidden />
                    ) : (
                      <XCircle className="size-3.5" aria-hidden />
                    )}
                    <span>
                      {question.is_correct
                        ? "إجابة صحيحة / مقبول"
                        : "إجابة غير صحيحة / يُعاد"}
                    </span>
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800">
                    يحتاج تصحيح المعلم
                  </span>
                )}
              </div>

              {question.question_text ? (
                <p className="mt-4 text-sm font-bold text-[#171717]">
                  {question.question_text}
                </p>
              ) : null}

              {question.question_image ? (
                <div className="mt-3 overflow-hidden rounded-2xl border border-[#E5EFED] bg-[#FAFDFC] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={question.question_image}
                    alt="صورة السؤال"
                    className="max-h-72 rounded-xl object-contain"
                  />
                </div>
              ) : null}

              {question.text_answer ? (
                <div className="mt-4 rounded-2xl border border-[#E8F1EF] bg-[#FAFDFC] p-4">
                  <p className="text-xs font-bold text-[#6B7280]">
                    إجابة الطالب النصية:
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#171717]">
                    {question.text_answer}
                  </p>
                </div>
              ) : null}

              {renderSubmissionMedia(question)}

              {question.answers.length > 0 ? (
                <div className="mt-4 flex flex-col gap-2">
                  {question.answers.map((choice, cIdx) => (
                    <div
                      key={choice.answer_id ?? cIdx}
                      className={cn(
                        "flex items-center justify-between rounded-2xl border px-4 py-2.5 text-sm",
                        choice.is_selected && choice.is_correct
                          ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                          : choice.is_selected && !choice.is_correct
                            ? "border-rose-300 bg-rose-50 text-rose-900"
                            : choice.is_correct
                              ? "border-emerald-200 bg-emerald-50/40 text-emerald-800"
                              : "border-[#E8F1EF] bg-[#FAFDFC] text-[#374151]",
                      )}
                    >
                      <span>{choice.answer_text}</span>
                      <div className="flex items-center gap-2 text-xs font-bold">
                        {choice.is_selected ? (
                          <span>اختيار الطالب</span>
                        ) : null}
                        {choice.is_correct ? (
                          <CheckCircle2
                            className="size-4 text-emerald-600"
                            aria-hidden
                          />
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {showReviewControls ? (
                <div className="mt-5 border-t border-[#EEF4F3] pt-4">
                  <p className="mb-2.5 text-xs font-bold text-[#374151]">
                    قرار التصحيح:
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft(question.question_id, { is_correct: true })
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition",
                        draft.is_correct
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
                      )}
                    >
                      <CheckCircle2 className="size-4" aria-hidden />
                      <span>مقبول / صحيح</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateDraft(question.question_id, { is_correct: false })
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition",
                        !draft.is_correct
                          ? "bg-rose-600 text-white shadow-xs"
                          : "border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100",
                      )}
                    >
                      <XCircle className="size-4" aria-hidden />
                      <span>إرجاع بملاحظة / غير صحيح</span>
                    </button>
                  </div>

                  <div className="mt-3">
                    <label className="mb-1.5 block text-xs font-bold text-[#374151]">
                      ملاحظة المعلم للطالب (اختياري)
                    </label>
                    <textarea
                      rows={2}
                      value={draft.admin_comment}
                      onChange={(e) =>
                        updateDraft(question.question_id, {
                          admin_comment: e.target.value,
                        })
                      }
                      disabled={isSubmitting}
                      placeholder="اكتب ملاحظتك أو توجيهك للطالب هنا..."
                      className="w-full rounded-2xl border border-[#D9E5E3] bg-[#FAFDFC] px-4 py-2.5 text-sm text-[#171717] outline-none transition focus:border-primary focus:bg-white"
                    />
                  </div>
                </div>
              ) : question.admin_comment ? (
                <div className="mt-4 rounded-2xl border border-[#E5EFED] bg-[#F7FAF9] p-3.5 text-xs text-[#374151]">
                  <span className="font-bold text-[#171717]">
                    ملاحظة المصحح:{" "}
                  </span>
                  <span>{question.admin_comment}</span>
                </div>
              ) : null}
            </div>
          );
        })}

        {canSubmitReview && questions.length > 0 ? (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <BookLoader size="xs" showLabel={false} tone="inverse" label="جارٍ اعتماد التصحيح" />
                  <span>جاري اعتماد التصحيح...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-4" aria-hidden />
                  <span>اعتماد وإرسال التصحيح</span>
                </>
              )}
            </button>
          </div>
        ) : null}
      </form>
    </div>
  );
}
