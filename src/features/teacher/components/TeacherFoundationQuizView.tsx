"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Upload,
  Video,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import CircularLoader from "@/src/components/CircularLoader";
import type {
  CourseQuizAnswerPayload,
  StageExamCategory,
} from "@/src/features/products/api/getCourseQuizClient";
import { AudioRecorder } from "@/src/features/products/components/quiz/CoursePerformanceTaskView";
import { SelectedMediaPreview } from "@/src/features/products/components/quiz/SelectedMediaPreview";
import type {
  CourseQuizLoadResult,
  CourseQuizQuestion,
  CourseQuizSubmitResult,
} from "@/src/features/products/data/courseStages";
import {
  type FoundationQuizTarget,
  getFoundationQuizClient,
  submitFoundationQuizClient,
} from "@/src/features/teacher/api/foundationClient";
import { cn } from "@/src/lib/utils";

type TeacherFoundationQuizViewProps = {
  slug: string;
  target: FoundationQuizTarget;
  id: number;
  quizId?: number;
  category?: StageExamCategory;
};

function getDefaultMaxKb(type: CourseQuizQuestion["type"]): number {
  if (type === "video") return 200 * 1024;
  if (type === "image") return 50 * 1024;
  return 100 * 1024;
}

function getAcceptAttr(question: CourseQuizQuestion): string {
  if (question.upload?.accept) return question.upload.accept;
  switch (question.type) {
    case "image":
      return "image/*";
    case "audio":
      return "audio/*";
    case "video":
      return "video/*";
    default:
      return "*/*";
  }
}

export default function TeacherFoundationQuizView({
  slug,
  target,
  id,
  quizId,
  category,
}: TeacherFoundationQuizViewProps) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [quizData, setQuizData] = useState<CourseQuizLoadResult | null>(null);
  const [submitResult, setSubmitResult] =
    useState<CourseQuizSubmitResult | null>(null);

  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, number>
  >({});
  const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
  const [selectedFiles, setSelectedFiles] = useState<Record<number, File>>({});
  const [fileErrors, setFileErrors] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const backHref = `/teacher/foundation/courses/${encodeURIComponent(slug)}`;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(null);
      const res = await getFoundationQuizClient(
        slug,
        id,
        target,
        category,
        quizId,
      );
      if (cancelled) return;
      if (!res) {
        setLoadError("تعذر تحميل الاختبار أو أنه غير متاح حالياً.");
      } else {
        setQuizData(res);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [slug, id, target, category, quizId]);

  const activeQuiz = quizData?.mode === "active" ? quizData.quiz : null;
  const reviewData = quizData?.mode === "review" ? quizData.review : null;
  const questions = activeQuiz?.questions ?? [];
  const lastAttempt = activeQuiz?.lastAttempt ?? null;
  const isPendingReview = lastAttempt?.status === "pending";
  const isRejected = lastAttempt?.status === "rejected";

  const canSubmit = useMemo(() => {
    if (!activeQuiz || questions.length === 0 || isPendingReview) return false;
    return questions.every((q) => {
      if (q.type === "choice") return selectedAnswers[q.id] != null;
      if (q.type === "essay") return (textAnswers[q.id] ?? "").trim().length > 0;
      return selectedFiles[q.id] instanceof File;
    });
  }, [
    activeQuiz,
    questions,
    isPendingReview,
    selectedAnswers,
    textAnswers,
    selectedFiles,
  ]);

  const handleFileChange = (question: CourseQuizQuestion, file: File | null) => {
    if (!file) {
      setSelectedFiles((prev) => {
        const next = { ...prev };
        delete next[question.id];
        return next;
      });
      setFileErrors((prev) => {
        const next = { ...prev };
        delete next[question.id];
        return next;
      });
      return;
    }

    const maxKb = question.upload?.maxKilobytes ?? getDefaultMaxKb(question.type);
    if (file.size > maxKb * 1024) {
      const maxMb = Math.round(maxKb / 1024);
      setFileErrors((prev) => ({
        ...prev,
        [question.id]: `حجم الملف يتجاوز الحد المسموح (${maxMb} ميجابايت).`,
      }));
      return;
    }

    setFileErrors((prev) => {
      const next = { ...prev };
      delete next[question.id];
      return next;
    });
    setSelectedFiles((prev) => ({ ...prev, [question.id]: file }));
  };

  const handleSubmit = async () => {
    if (!activeQuiz || !canSubmit || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const payloads: CourseQuizAnswerPayload[] = questions.map((q) => {
      if (q.type === "choice") {
        return {
          question_id: q.id,
          answer_id: selectedAnswers[q.id],
        };
      }
      if (q.type === "essay") {
        return {
          question_id: q.id,
          text_answer: (textAnswers[q.id] ?? "").trim(),
        };
      }
      const file = selectedFiles[q.id];
      return {
        question_id: q.id,
        file,
        media_type: q.type,
      };
    });

    const result = await submitFoundationQuizClient(
      slug,
      id,
      payloads,
      target,
      quizId,
    );
    setIsSubmitting(false);

    if (!result) {
      setSubmitError("حدث خطأ أثناء إرسال الإجابات، يرجى المحاولة مرة أخرى.");
      return;
    }

    setSubmitResult(result);
  };

  if (loading) {
    return (
      <div
        className="flex min-h-[320px] items-center justify-center rounded-3xl border border-[#d8e2df] bg-white"
        dir="rtl"
      >
        <CircularLoader />
      </div>
    );
  }

  if (loadError || !quizData) {
    return (
      <div
        className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xs"
        dir="rtl"
      >
        <AlertCircle className="mx-auto size-10 text-rose-500" aria-hidden />
        <h1 className="mt-4 text-xl font-bold text-[#17211f]">
          {loadError ?? "تعذر تحميل الاختبار"}
        </h1>
        <Link
          href={backHref}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary/90"
        >
          <ArrowRight className="size-4" aria-hidden />
          <span>العودة إلى مراحل البرنامج</span>
        </Link>
      </div>
    );
  }

  if (submitResult) {
    const needsManualReview = submitResult.attempt?.needsReview ?? false;
    const passed = submitResult.passed;

    return (
      <div className="flex flex-col gap-6" dir="rtl">
        <div className="rounded-3xl border border-[#d8e2df] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div
              className={cn(
                "flex size-16 items-center justify-center rounded-2xl",
                needsManualReview
                  ? "bg-amber-100 text-amber-700"
                  : passed
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-rose-100 text-rose-700",
              )}
            >
              {needsManualReview ? (
                <Clock className="size-8" aria-hidden />
              ) : passed ? (
                <CheckCircle2 className="size-8" aria-hidden />
              ) : (
                <XCircle className="size-8" aria-hidden />
              )}
            </div>

            <h1 className="mt-4 text-2xl font-bold text-[#17211f]">
              {needsManualReview
                ? "تم استلام إجاباتك للمراجعة"
                : passed
                  ? "أحسنت! تم اجتياز الاختبار"
                  : "لم يتم اجتياز الاختبار"}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#53605d]">
              {submitResult.message}
            </p>

            {!needsManualReview && submitResult.totalQuestions > 0 ? (
              <div className="mt-5 flex flex-wrap justify-center gap-4 rounded-2xl border border-[#e3ece9] bg-[#f7faf9] px-6 py-4 text-sm">
                <div>
                  <span className="text-[#53605d]">النتيجة: </span>
                  <strong className="text-[#0F4C46]">
                    {submitResult.score}%
                  </strong>
                </div>
                <div>
                  <span className="text-[#53605d]">الإجابات الصحيحة: </span>
                  <strong className="text-[#17211f]">
                    {submitResult.correctAnswers} / {submitResult.totalQuestions}
                  </strong>
                </div>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={backHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F4C46] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#0c3c37]"
              >
                <ArrowRight className="size-4" aria-hidden />
                <span>العودة إلى مراحل البرنامج</span>
              </Link>
              {!passed && !needsManualReview ? (
                <button
                  type="button"
                  onClick={() => {
                    setSubmitResult(null);
                    setSelectedAnswers({});
                    setTextAnswers({});
                    setSelectedFiles({});
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#d5e3e0] px-6 py-2.5 text-sm font-bold text-[#0F4C46] transition hover:bg-[#f4faf9]"
                >
                  <span>إعادة المحاولة</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (reviewData) {
    return (
      <div className="flex flex-col gap-6" dir="rtl">
        <div className="rounded-3xl border border-[#d8e2df] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href={backHref}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
              >
                <ArrowRight className="size-3.5" aria-hidden />
                <span>العودة إلى مراحل البرنامج</span>
              </Link>
              <h1 className="mt-2 text-2xl font-bold text-[#17211f]">
                {reviewData.title}
              </h1>
              <p className="mt-1 text-sm text-[#53605d]">{reviewData.message}</p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800">
              النتيجة: {reviewData.score}% ({reviewData.correctAnswers} /{" "}
              {reviewData.totalQuestions})
            </div>
          </div>

          {reviewData.attempt.feedback ? (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <strong>ملاحظات المراجع: </strong>
              {reviewData.attempt.feedback}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4">
          {reviewData.questions.map((question, idx) => (
            <div
              key={question.id}
              className="rounded-3xl border border-[#d8e2df] bg-white p-6 shadow-xs"
            >
              <p className="text-base font-bold text-[#17211f]">
                {idx + 1}. {question.text}
              </p>

              {question.type === "choice" ? (
                <div className="mt-4 flex flex-col gap-2">
                  {question.answers.map((ans) => {
                    const isSelected =
                      ans.isSelected ||
                      reviewData.selections[question.id] === ans.id;
                    return (
                      <div
                        key={ans.id}
                        className={cn(
                          "flex items-center justify-between rounded-xl border px-4 py-3 text-sm",
                          ans.isCorrect
                            ? "border-emerald-300 bg-emerald-50 font-bold text-emerald-900"
                            : isSelected
                              ? "border-rose-300 bg-rose-50 text-rose-900"
                              : "border-[#e3ece9] bg-[#fbfdfc] text-[#34413e]",
                        )}
                      >
                        <span>{ans.text}</span>
                        {ans.isCorrect ? (
                          <span className="text-xs font-bold text-emerald-700">
                            إجابة صحيحة
                          </span>
                        ) : isSelected ? (
                          <span className="text-xs font-bold text-rose-700">
                            اختيارك
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-4 space-y-2 rounded-2xl bg-[#f7faf9] p-4 text-sm text-[#2d3835]">
                  {question.submittedText ? (
                    <p className="whitespace-pre-line">
                      {question.submittedText}
                    </p>
                  ) : null}
                  {question.submittedFile ? (
                    <a
                      href={question.submittedFile}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
                    >
                      <span>عرض الملف المرفق</span>
                      <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  ) : null}
                </div>
              )}

              {question.adminComment ? (
                <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  تعليق المصحح: {question.adminComment}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6" dir="rtl">
      <section className="rounded-3xl border border-[#d8e2df] bg-white p-6 shadow-xs sm:p-8">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
        >
          <ArrowRight className="size-3.5" aria-hidden />
          <span>العودة إلى مراحل البرنامج</span>
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="size-6 text-[#0F4C46]" aria-hidden />
            <h1 className="text-2xl font-bold text-[#17211f]">
              {activeQuiz?.title ?? "الاختبار"}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#53605d]">
            <span className="rounded-full bg-[#f4faf9] px-3 py-1.5 text-[#0F4C46]">
              عدد الأسئلة: {activeQuiz?.totalQuestions ?? questions.length}
            </span>
            {activeQuiz?.passingPercentage ? (
              <span className="rounded-full bg-[#f4faf9] px-3 py-1.5 text-[#0F4C46]">
                نسبة النجاح: {activeQuiz.passingPercentage}%
              </span>
            ) : null}
          </div>
        </div>

        {isPendingReview ? (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
            <Clock className="size-4 shrink-0" aria-hidden />
            <span>
              إجاباتك السابقة قيد المراجعة حالياً. سيتم إتاحة إعادة المحاولة إذا
              تطلب الأمر بعد انتهاء التصحيح.
            </span>
          </div>
        ) : null}

        {isRejected ? (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
            <div className="flex items-center gap-2 font-bold">
              <XCircle className="size-4 shrink-0" aria-hidden />
              <span>تم رفض التسليم السابق — يرجى التعديل وإعادة الإرسال</span>
            </div>
            {lastAttempt?.feedback ? (
              <p className="mt-1 text-xs">
                سبب الرفض: {lastAttempt.feedback}
              </p>
            ) : null}
          </div>
        ) : null}
      </section>

      <div className="flex flex-col gap-4">
        {questions.map((question, idx) => {
          const selectedFile = selectedFiles[question.id];
          const maxKb =
            question.upload?.maxKilobytes ?? getDefaultMaxKb(question.type);
          const fileErr = fileErrors[question.id];

          return (
            <div
              key={question.id}
              className="rounded-3xl border border-[#d8e2df] bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-base font-bold text-[#17211f]">
                  {idx + 1}. {question.text}
                </h2>
                {question.typeLabel ? (
                  <span className="rounded-full bg-[#F1F5F4] px-3 py-1 text-xs font-semibold text-[#53605d]">
                    {question.typeLabel}
                  </span>
                ) : null}
              </div>

              {question.studentHint ? (
                <p className="mt-2 text-xs text-[#69726f]">
                  {question.studentHint}
                </p>
              ) : null}

              {question.image ? (
                <div className="mt-4 overflow-hidden rounded-2xl border border-[#e3ece9]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={question.image}
                    alt={question.text}
                    className="max-h-72 w-full object-contain bg-[#f7faf9]"
                  />
                </div>
              ) : null}

              {question.type === "choice" ? (
                <div className="mt-4 flex flex-col gap-2.5">
                  {question.answers.map((answer) => {
                    const checked = selectedAnswers[question.id] === answer.id;
                    return (
                      <label
                        key={answer.id}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition",
                          checked
                            ? "border-[#0F4C46] bg-[#eef7f6] font-bold text-[#0F4C46]"
                            : "border-[#e3ece9] bg-white text-[#2d3835] hover:bg-[#f9fcfb]",
                          isPendingReview && "pointer-events-none opacity-70",
                        )}
                      >
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          checked={checked}
                          disabled={isPendingReview}
                          onChange={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [question.id]: answer.id,
                            }))
                          }
                          className="size-4 accent-[#0F4C46]"
                        />
                        <span>{answer.text}</span>
                      </label>
                    );
                  })}
                </div>
              ) : question.type === "essay" ? (
                <div className="mt-4">
                  <textarea
                    rows={4}
                    disabled={isPendingReview}
                    value={textAnswers[question.id] ?? ""}
                    onChange={(e) =>
                      setTextAnswers((prev) => ({
                        ...prev,
                        [question.id]: e.target.value,
                      }))
                    }
                    placeholder="اكتب إجابتك هنا..."
                    className="w-full rounded-2xl border border-[#d8e2df] bg-[#fbfdfc] p-4 text-sm text-[#17211f] outline-none focus:border-[#0F4C46]"
                  />
                </div>
              ) : question.type === "audio" ? (
                <div className="mt-4 space-y-3">
                  <AudioRecorder
                    questionId={question.id}
                    file={selectedFile}
                    maxKilobytes={maxKb}
                    externalError={fileErr}
                    onFileChange={(file) => handleFileChange(question, file)}
                  />
                  {selectedFile ? (
                    <SelectedMediaPreview file={selectedFile} type="audio" />
                  ) : null}
                </div>
              ) : (
                <div className="mt-4">
                  <label
                    className={cn(
                      "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#b9ccc7] bg-[#f7faf9] px-4 py-6 text-center transition hover:bg-[#eef7f6]",
                      isPendingReview && "pointer-events-none opacity-60",
                    )}
                  >
                    <div className="flex size-10 items-center justify-center rounded-xl bg-white text-primary shadow-2xs">
                      {question.type === "image" ? (
                        <ImageIcon className="size-5" aria-hidden />
                      ) : question.type === "video" ? (
                        <Video className="size-5" aria-hidden />
                      ) : question.type === "file" ? (
                        <FileText className="size-5" aria-hidden />
                      ) : (
                        <Upload className="size-5" aria-hidden />
                      )}
                    </div>
                    <span className="text-sm font-bold text-[#0F4C46]">
                      اضغط لاختيار ملف للإجابة
                    </span>
                    <span className="text-xs text-[#69726f]">
                      الحد الأقصى: {Math.round(maxKb / 1024)} ميجابايت
                    </span>
                    <input
                      type="file"
                      className="sr-only"
                      disabled={isPendingReview}
                      accept={getAcceptAttr(question)}
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        handleFileChange(question, file);
                      }}
                    />
                  </label>
                  {fileErr ? (
                    <p className="mt-2 text-xs font-medium text-rose-600">
                      {fileErr}
                    </p>
                  ) : null}
                  {selectedFile ? (
                    <SelectedMediaPreview
                      file={selectedFile}
                      type={question.type}
                    />
                  ) : null}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {submitError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {submitError}
        </div>
      ) : null}

      {!isPendingReview ? (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!canSubmit || isSubmitting}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 rounded-full bg-[#0F4C46] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#0c3c37] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? <CircularLoader /> : null}
            <span>إرسال الإجابات</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
