"use client";

import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Download,
  FileText,
  LockKeyhole,
  Mic,
  ShieldCheck,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import BookLoader from "@/src/components/BookLoader";
import {
  getOrganizationTeacherFoundationCorrection,
  getOrganizationTeacherFoundationError,
  submitOrganizationTeacherFoundationCorrection,
} from "@/src/features/organization/api/teacherFoundationClient";
import type {
  OrganizationTeacherFoundationCorrectionDetail,
  OrganizationTeacherFoundationCorrectionQuestion,
  OrganizationTeacherFoundationGrade,
} from "@/src/features/organization/types/teacherFoundation";
import { formatTeacherDateTime } from "@/src/features/teacher/components/correctionLabels";

type ReviewState =
  | { status: "loading" }
  | {
      status: "success";
      item: OrganizationTeacherFoundationCorrectionDetail;
      key: string;
    }
  | { status: "error"; message: string; code?: number; key: string };

type Draft = { isCorrect: boolean | null; comment: string };

function proxiedFileUrl(file: string) {
  return `/api/organization/correction-file?url=${encodeURIComponent(file)}`;
}

function typeLabel(type: string) {
  switch (type) {
    case "choice":
      return "اختيار من متعدد";
    case "essay":
      return "سؤال مقالي";
    case "image":
      return "صورة";
    case "audio":
      return "صوت";
    case "video":
      return "فيديو";
    case "file":
      return "ملف";
    default:
      return type;
  }
}

function QuestionMedia({
  question,
  onImageOpen,
}: {
  question: OrganizationTeacherFoundationCorrectionQuestion;
  onImageOpen: (url: string) => void;
}) {
  const file = question.file;
  if (!file) return null;

  if (question.type === "image") {
    return (
      <div className="mt-4 overflow-hidden rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={file}
          alt="مرفق صورة من المعلم"
          className="mx-auto max-h-[520px] w-full cursor-zoom-in rounded-xl object-contain"
          onClick={() => onImageOpen(file)}
        />
        <button
          type="button"
          onClick={() => onImageOpen(file)}
          className="mt-2 text-xs font-semibold text-[#00655c] underline"
        >
          تكبير الصورة
        </button>
      </div>
    );
  }

  if (question.type === "audio") {
    return (
      <section
        className="mt-4 rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-4"
        aria-label="مشغل الصوت"
      >
        <div className="mb-3 flex items-center gap-2 font-semibold">
          <Mic size={17} aria-hidden />
          مشغل الصوت
        </div>
        <audio
          controls
          preload="metadata"
          className="w-full"
          src={proxiedFileUrl(file)}
        >
          المتصفح لا يدعم تشغيل الصوت.
        </audio>
      </section>
    );
  }

  if (question.type === "video") {
    return (
      <section
        className="mt-4 rounded-2xl border border-[#bdc9c6] bg-white p-4"
        aria-label="مشغل الفيديو"
      >
        <div className="mb-3 flex items-center gap-2 font-semibold">
          <Video size={17} aria-hidden />
          مشغل الفيديو
        </div>
        <video
          controls
          preload="metadata"
          className="max-h-[520px] w-full rounded-xl bg-[#2b302f]"
          src={proxiedFileUrl(file)}
        >
          المتصفح لا يدعم تشغيل الفيديو.
        </video>
      </section>
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-4">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <FileText size={17} aria-hidden />
        <span>مرفق الإجابة</span>
      </div>
      <a
        href={`${proxiedFileUrl(file)}&download=1`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 rounded-xl bg-[#00655c] px-4 py-2 text-xs font-bold text-white hover:bg-[#00524a]"
      >
        <Download size={15} aria-hidden />
        <span>تحميل / عرض الملف</span>
      </a>
    </div>
  );
}

export default function OrganizationTeacherFoundationCorrectionReviewPage({
  correctionSlug,
  organizationName,
  listQuery,
}: {
  correctionSlug: string;
  organizationName: string;
  listQuery?: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<ReviewState>({ status: "loading" });
  const [retry, setRetry] = useState(0);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const requestKey = `${correctionSlug}:${retry}`;
  const backHref = listQuery
    ? `/organization/teacher-foundation/corrections?${listQuery}`
    : "/organization/teacher-foundation/corrections";

  useEffect(() => {
    const controller = new AbortController();
    void getOrganizationTeacherFoundationCorrection(
      correctionSlug,
      controller.signal,
    )
      .then((item) => {
        if (controller.signal.aborted) return;
        const initialDrafts: Record<number, Draft> = {};
        for (const q of item.questions ?? []) {
          initialDrafts[q.question_id] = {
            isCorrect: q.is_correct,
            comment: q.admin_comment ?? "",
          };
        }
        setDrafts(initialDrafts);
        setState({ status: "success", item, key: requestKey });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const err = getOrganizationTeacherFoundationError(
          error,
          "تعذر تحميل تفاصيل التسليم.",
        );
        setState({
          status: "error",
          message: err.message,
          code: err.status,
          key: requestKey,
        });
      });

    return () => controller.abort();
  }, [correctionSlug, requestKey]);

  const item =
    state.status === "success" && state.key === requestKey ? state.item : null;

  const isReviewable = useMemo(() => {
    if (!item) return false;
    return item.questions.some((q) => q.needs_review) || item.needs_review;
  }, [item]);

  const canSubmit = useMemo(() => {
    if (!item) return false;
    const reviewQuestions = item.questions.filter(
      (q) => q.needs_review || q.type !== "choice",
    );
    const targets = reviewQuestions.length > 0 ? reviewQuestions : item.questions;
    return targets.every((q) => drafts[q.question_id]?.isCorrect !== null && drafts[q.question_id]?.isCorrect !== undefined);
  }, [drafts, item]);

  const handleSubmit = async () => {
    if (!item || !canSubmit || submitting) return;
    setSubmitting(true);
    setSubmitError("");

    const questionsToGrade: OrganizationTeacherFoundationGrade[] =
      item.questions
        .filter((q) => drafts[q.question_id]?.isCorrect !== null && drafts[q.question_id]?.isCorrect !== undefined)
        .map((q) => {
          const draft = drafts[q.question_id];
          const isCorrect = Boolean(draft.isCorrect);
          const comment = draft.comment.trim();
          return {
            question_id: q.question_id,
            is_correct: isCorrect,
            ...(!isCorrect && comment ? { comment } : {}),
          };
        });

    try {
      const res = await submitOrganizationTeacherFoundationCorrection(
        correctionSlug,
        questionsToGrade,
      );
      toast.success(res.message || "تم حفظ التصحيح بنجاح.");
      setState({ status: "success", item: res.data, key: requestKey });
      router.refresh();
    } catch (error) {
      const err = getOrganizationTeacherFoundationError(
        error,
        "تعذر حفظ التصحيح، يرجى المحاولة مرة أخرى.",
      );
      setSubmitError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (state.status === "loading" || state.key !== requestKey) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-3xl border border-[#bdc9c6] bg-white">
        <BookLoader label="جارٍ تحميل تفاصيل التسليم..." />
      </div>
    );
  }

  if (state.status === "error" || !item) {
    return (
      <div
        className="rounded-3xl border border-[#e3b1ab] bg-[#fff4f2] p-8 text-center"
        dir="rtl"
      >
        {state.status === "error" && state.code === 403 ? (
          <LockKeyhole className="mx-auto size-10 text-[#9c382a]" aria-hidden />
        ) : (
          <AlertCircle className="mx-auto size-10 text-[#9c382a]" aria-hidden />
        )}
        <h1 className="mt-3 text-lg font-bold text-[#9c382a]">
          {state.status === "error" ? state.message : "تعذر تحميل التسليم."}
        </h1>
        <div className="mt-4 flex justify-center gap-3">
          <Link
            href={backHref}
            className="rounded-xl border border-[#bdc9c6] bg-white px-5 py-2.5 text-sm font-bold text-[#181d1c]"
          >
            العودة للقائمة
          </Link>
          <button
            type="button"
            onClick={() => setRetry((n) => n + 1)}
            className="rounded-xl bg-[#00655c] px-5 py-2.5 text-sm font-bold text-white"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-right text-[#181d1c]" dir="rtl">
      <header className="rounded-3xl border border-[#bdc9c6] bg-white p-6 shadow-xs">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00655c] hover:underline"
        >
          <ArrowRight className="size-3.5" aria-hidden />
          <span>العودة إلى تصحيح تأسيس المعلمين</span>
        </Link>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#00655c]">
              {organizationName} · تصحيح مسار التأسيس
            </p>
            <h1 className="text-2xl font-extrabold text-[#181d1c]">
              {item.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#3e4946]">
              <span>
                المعلم: <strong>{item.teacher?.name ?? "—"}</strong>
              </span>
              {item.course ? (
                <span>
                  البرنامج: <strong>{item.course.title}</strong>
                </span>
              ) : null}
              {item.stage ? (
                <span>
                  المرحلة: <strong>{item.stage.title}</strong>
                </span>
              ) : null}
              {item.submitted_at ? (
                <span>
                  تاريخ التسليم:{" "}
                  <strong>{formatTeacherDateTime(item.submitted_at)}</strong>
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f5f2] px-3.5 py-1.5 text-xs font-bold text-[#00655c]">
              <ShieldCheck className="size-4" aria-hidden />
              <span>{item.status_label}</span>
            </span>
            {item.score != null ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0f5f2] px-3.5 py-1.5 text-xs font-bold text-[#181d1c]">
                <BadgeCheck className="size-4 text-[#00655c]" aria-hidden />
                <span>النتيجة: {item.score}%</span>
              </span>
            ) : null}
          </div>
        </div>
      </header>

      <div className="space-y-4">
        {item.questions.map((question, idx) => {
          const draft = drafts[question.question_id] ?? {
            isCorrect: question.is_correct,
            comment: question.admin_comment ?? "",
          };
          const canGradeQuestion =
            isReviewable || question.needs_review || question.type !== "choice";

          return (
            <section
              key={question.question_id}
              className="rounded-3xl border border-[#bdc9c6] bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-base font-bold text-[#181d1c]">
                  {idx + 1}. {question.question_text}
                </h2>
                <span className="rounded-full bg-[#f0f5f2] px-3 py-1 text-xs font-semibold text-[#3e4946]">
                  {question.type_label || typeLabel(question.type)}
                </span>
              </div>

              {question.type === "choice" ? (
                <div className="mt-4 space-y-2">
                  {question.answers && question.answers.length > 0 ? (
                    question.answers.map((ans) => {
                      const selected =
                        ans.is_selected || question.answer_id === ans.id;
                      return (
                        <div
                          key={ans.id}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                            ans.is_correct
                              ? "border-emerald-300 bg-emerald-50 font-bold text-emerald-900"
                              : selected
                                ? "border-rose-300 bg-rose-50 text-rose-900"
                                : "border-[#dce6e2] bg-[#fafcfb]"
                          }`}
                        >
                          <span>{ans.answer_text}</span>
                          {selected ? (
                            <span className="text-xs font-bold">
                              اختيار المعلم
                            </span>
                          ) : null}
                        </div>
                      );
                    })
                  ) : question.selected_answer_text ? (
                    <div className="rounded-xl border border-[#dce6e2] bg-[#f7faf8] px-4 py-3 text-sm">
                      إجابة المعلم: <strong>{question.selected_answer_text}</strong>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {question.text_answer ? (
                <div className="mt-4 rounded-2xl border border-[#dce6e2] bg-[#f7faf8] p-4 text-sm leading-7 text-[#181d1c]">
                  <p className="mb-1 text-xs font-bold text-[#53605d]">
                    إجابة المعلم النصية:
                  </p>
                  <p className="whitespace-pre-line">{question.text_answer}</p>
                </div>
              ) : null}

              <QuestionMedia
                question={question}
                onImageOpen={(url) => setLightboxImage(url)}
              />

              {canGradeQuestion ? (
                <div className="mt-5 border-t border-[#e5ece9] pt-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-bold text-[#3e4946]">
                      تقييم الإجابة:
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) => ({
                          ...prev,
                          [question.question_id]: {
                            ...draft,
                            isCorrect: true,
                          },
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                        draft.isCorrect === true
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-[#bdc9c6] bg-white text-[#181d1c] hover:bg-emerald-50"
                      }`}
                    >
                      <CheckCircle2 className="size-4" aria-hidden />
                      <span>إجابة صحيحة (قبول)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) => ({
                          ...prev,
                          [question.question_id]: {
                            ...draft,
                            isCorrect: false,
                          },
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                        draft.isCorrect === false
                          ? "border-rose-600 bg-rose-600 text-white"
                          : "border-[#bdc9c6] bg-white text-[#181d1c] hover:bg-rose-50"
                      }`}
                    >
                      <AlertCircle className="size-4" aria-hidden />
                      <span>إجابة خاطئة (رفض)</span>
                    </button>
                  </div>

                  {draft.isCorrect === false ? (
                    <div className="mt-3">
                      <label className="mb-1.5 block text-xs font-bold text-[#3e4946]">
                        سبب الرفض / ملاحظة للمعلم (اختياري)
                      </label>
                      <textarea
                        rows={2}
                        value={draft.comment}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [question.question_id]: {
                              ...draft,
                              comment: e.target.value,
                            },
                          }))
                        }
                        placeholder="اكتب ملاحظة أو سبب الرفض..."
                        className="w-full rounded-xl border border-[#bdc9c6] bg-[#fafcfb] p-3 text-sm outline-none focus:border-[#00655c]"
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      {submitError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {submitError}
        </div>
      ) : null}

      {isReviewable ? (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!canSubmit || submitting}
            onClick={handleSubmit}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#00655c] px-8 text-sm font-bold text-white transition hover:bg-[#00524a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>{submitting ? "جارٍ الحفظ..." : "حفظ واعتماد التصحيح"}</span>
          </button>
        </div>
      ) : null}

      {lightboxImage ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxImage}
            alt="معاينة مكبرة"
            className="max-h-[90vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      ) : null}
    </div>
  );
}
