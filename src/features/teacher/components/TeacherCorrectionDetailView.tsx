"use client";

import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Eye,
  FileText,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";

import {
  fetchTeacherCorrectionDetail,
  submitTeacherCorrection,
} from "@/src/features/teacher/api/correctionsClient";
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

function VideoSubmissionPlayer({
  src,
  className,
  autoPlay = false,
}: {
  src: string;
  className?: string;
  autoPlay?: boolean;
}) {
  const [unsupportedCodec, setUnsupportedCodec] = useState(false);

  return (
    <>
      <video
        controls
        autoPlay={autoPlay}
        playsInline
        preload="auto"
        src={src}
        onLoadedMetadata={(event) => {
          if (event.currentTarget.videoWidth === 0) {
            setUnsupportedCodec(true);
          }
        }}
        onError={() => setUnsupportedCodec(true)}
        className={className}
      />
      {unsupportedCodec ? (
        <div className="border-t border-amber-500/30 bg-amber-950/80 px-3.5 py-2.5 text-xs text-amber-100">
          تعذر عرض صورة الفيديو لأن ترميزه (مثل HEVC / H.265) غير مدعوم في هذا
          المتصفح؛ يمكنك فتحه أو تحميله لتشغيله في مشغل الفيديو على جهازك.
        </div>
      ) : null}
    </>
  );
}

function renderSubmissionMedia(
  question: TeacherCorrectionQuestion,
  onPreviewImage: (url: string) => void,
  onPreviewVideo: (url: string) => void,
) {
  if (!question.file) return null;

  const type = question.type;
  const lowerUrl = question.file.toLowerCase();

  if (
    type === "image" ||
    /\.(png|jpe?g|webp|gif)(\?|$)/i.test(lowerUrl)
  ) {
    return (
      <div className="mt-3">
        <button
          type="button"
          onClick={() => onPreviewImage(question.file!)}
          aria-label="عرض صورة تسليم الطالب"
          className="group relative inline-block overflow-hidden rounded-2xl border border-[#E5EFED] bg-white p-1.5 shadow-xs transition hover:border-primary"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={question.file}
            alt="تسليم الطالب"
            className="size-28 rounded-xl object-cover"
          />
          <span className="absolute inset-1.5 flex items-center justify-center rounded-xl bg-black/30 text-white transition group-hover:bg-black/45">
            <span className="flex size-9 items-center justify-center rounded-full bg-black/55 backdrop-blur-xs">
              <Eye className="size-4" aria-hidden />
            </span>
          </span>
        </button>
      </div>
    );
  }

  if (type === "video" || /\.(mp4|mov|avi|webm)(\?|$)/i.test(lowerUrl)) {
    return (
      <div className="mt-3 overflow-hidden rounded-2xl border border-[#E5EFED] bg-[#0B1211]">
        <VideoSubmissionPlayer
          src={question.file}
          className="max-h-96 w-full bg-black"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#111918] px-3.5 py-2 text-xs">
          <button
            type="button"
            onClick={() => onPreviewVideo(question.file!)}
            className="inline-flex items-center gap-1.5 font-bold text-[#7DE2D1] transition hover:text-white"
          >
            <Eye className="size-3.5" aria-hidden />
            <span>عرض في نافذة أكبر</span>
          </button>
          <a
            href={question.file}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-white/80 transition hover:text-white"
          >
            <span>فتح / تحميل الفيديو</span>
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </div>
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
        href={`/api/course-file?url=${encodeURIComponent(question.file)}`}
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
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);
  const [openQuestions, setOpenQuestions] = useState<Record<number, boolean>>(
    () => {
      const firstId = initialItem.questions?.[0]?.question_id;
      return firstId !== undefined ? { [firstId]: true } : {};
    },
  );

  useEffect(() => {
    if (!previewImageUrl && !previewVideoUrl) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPreviewImageUrl(null);
        setPreviewVideoUrl(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [previewImageUrl, previewVideoUrl]);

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

  function toggleQuestion(questionId: number) {
    setOpenQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  }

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
      const isCorrect = draft ? draft.is_correct : q.is_correct;
      return {
        question_id: q.question_id,
        is_correct: isCorrect,
        admin_comment: isCorrect ? null : draft?.admin_comment.trim() || null,
      };
    });

    setIsSubmitting(true);

    const latest = await fetchTeacherCorrectionDetail(item.slug);
    if (latest && !latest.needs_review) {
      setItem(latest);
      setDrafts(
        Object.fromEntries(
          (latest.questions ?? []).map((q) => [
            q.question_id,
            { is_correct: q.is_correct, admin_comment: q.admin_comment ?? "" },
          ]),
        ),
      );
      setIsSubmitting(false);
      toast.error("تمت مراجعة هذا التسليم واعتماده مسبقاً من جهة أخرى.");
      router.refresh();
      return;
    }

    const result = await submitTeacherCorrection(item.slug, payload);
    setIsSubmitting(false);

    if (!result.success) {
      if (
        result.statusCode === 409 ||
        result.statusCode === 404 ||
        result.statusCode === 403
      ) {
        const fresh = await fetchTeacherCorrectionDetail(item.slug);
        if (fresh) {
          setItem(fresh);
          setDrafts(
            Object.fromEntries(
              (fresh.questions ?? []).map((q) => [
                q.question_id,
                {
                  is_correct: q.is_correct,
                  admin_comment: q.admin_comment ?? "",
                },
              ]),
            ),
          );
          router.refresh();
        }
      }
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
              {item.course?.title ? (
                <span>
                  البرنامج:{" "}
                  <strong className="text-[#171717]">{item.course.title}</strong>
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
          const isOpen = Boolean(openQuestions[question.question_id]);

          return (
            <div
              key={question.question_id}
              className="rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs sm:p-6"
            >
              <button
                type="button"
                onClick={() => toggleQuestion(question.question_id)}
                aria-expanded={isOpen}
                className="flex w-full flex-wrap items-center justify-between gap-2 text-right"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#E8F6F4] text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-xs font-bold text-[#4B5563]">
                      {question.type_label}
                    </span>
                    {!isOpen && question.question_text ? (
                      <span className="truncate text-xs text-[#6B7280]">
                        {question.question_text}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2">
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
                  <ChevronDown
                    className={cn(
                      "size-4 shrink-0 text-[#6B7280] transition-transform",
                      isOpen && "rotate-180",
                    )}
                    aria-hidden
                  />
                </div>
              </button>

              {isOpen ? (
                <div className="mt-3 border-t border-[#EEF4F3] pt-4">
                  {question.question_text ? (
                    <p className="text-sm font-bold text-[#171717]">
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

              {renderSubmissionMedia(question, setPreviewImageUrl, setPreviewVideoUrl)}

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
                  <div className="flex flex-wrap gap-2.5 justify-end">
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

                  {!draft.is_correct ? (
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
                  ) : null}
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

      {previewImageUrl ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="معاينة صورة تسليم الطالب"
          onClick={() => setPreviewImageUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-3xl bg-white p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setPreviewImageUrl(null)}
              aria-label="إغلاق المعاينة"
              className="absolute end-5 top-5 z-10 flex size-9 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/85"
            >
              <X className="size-4" aria-hidden />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImageUrl}
              alt="معاينة تسليم الطالب"
              className="max-h-[82vh] w-auto max-w-full rounded-2xl object-contain"
            />
          </div>
        </div>
      ) : null}
      {previewVideoUrl ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="معاينة فيديو تسليم الطالب"
          onClick={() => setPreviewVideoUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl bg-black p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setPreviewVideoUrl(null)}
              aria-label="إغلاق المعاينة"
              className="absolute end-5 top-5 z-10 flex size-9 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/35"
            >
              <X className="size-4" aria-hidden />
            </button>
            <VideoSubmissionPlayer
              src={previewVideoUrl}
              autoPlay
              className="max-h-[82vh] w-full rounded-2xl bg-black"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
