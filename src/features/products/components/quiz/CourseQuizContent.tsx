"use client";

import Link from "next/link";
import Image from "next/image";
import { Check, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import PageHeader from "@/src/components/PageHeader";
import BookLoader from "@/src/components/BookLoader";
import CircularLoader from "@/src/components/CircularLoader";
import { Button } from "@/src/components/ui/button";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { useQuizSubmission } from "./useQuizSubmission";
import {
  getCourseQuizClient,
  submitCourseQuizClient,
  type CourseQuizAnswerPayload,
  type StageExamCategory,
} from "@/src/features/products/api/getCourseQuizClient";
import QuizResultModal from "@/src/features/products/components/quiz/QuizResultModal";
import { AudioRecorder } from "@/src/features/products/components/quiz/CoursePerformanceTaskView";
import { SelectedMediaPreview } from "@/src/features/products/components/quiz/SelectedMediaPreview";
import type {
  CourseQuiz,
  CourseQuizLoadResult,
  CourseQuizSubmitResult,
} from "@/src/features/products/data/courseStages";
import { CATEGORY_META } from "@/src/features/products/data/categoryMeta";
import { productDetailHref } from "@/src/features/products/types";

type CourseQuizContentProps = {
  slug: string;
  lessonId: number;
  quizTarget?: "lesson" | "content" | "stageExam";
  contentQuizId?: number;
  stageExamCategory?: StageExamCategory;
  courseTitle: string;
  isReview?: boolean;
  initialQuizLoad?: CourseQuizLoadResult | null;
};

function getAnswerState(
  isSubmitted: boolean,
  isSelected: boolean,
  isCorrect: boolean,
): "default" | "selected" | "correct" | "wrong" {
  if (!isSubmitted) {
    return isSelected ? "selected" : "default";
  }

  if (isCorrect) {
    return "correct";
  }

  if (isSelected) {
    return "wrong";
  }

  return "default";
}

const answerStateClasses: Record<ReturnType<typeof getAnswerState>, string> = {
  default: "border-[#E8E8E8] bg-white",
  selected: "border-primary bg-white ring-1 ring-primary/20",
  correct: "border-[#22A06B] bg-[#E8F7EF] ring-1 ring-[#22A06B]/20",
  wrong: "border-[#E34949] bg-[#FDEDED] ring-1 ring-[#E34949]/20",
};

function shouldShowQuizText(text: string | null | undefined): boolean {
  const trimmed = text?.trim() ?? "";
  return trimmed.length > 0 && trimmed !== "-";
}

const quizImageClassName = "size-[100px] shrink-0 rounded-xl object-cover";

function reviewToQuiz(
  review: CourseQuizLoadResult & { mode: "review" },
): CourseQuiz {
  return {
    id: 0,
    title: review.review.title,
    totalQuestions: review.review.totalQuestions,
    passingPercentage: review.review.passingPercentage,
    questions: review.review.questions,
    lastAttempt: review.review.attempt,
  };
}

export default function CourseQuizContent({
  slug,
  lessonId,
  quizTarget = "lesson",
  contentQuizId,
  stageExamCategory: forcedStageExamCategory,
  courseTitle,
  isReview = false,
  initialQuizLoad = null,
}: CourseQuizContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stageTitle = searchParams.get("stage") ?? "المرحلة الأولى";
  const categoryParam = searchParams.get("category");
  const stageExamCategory: StageExamCategory | undefined =
    forcedStageExamCategory ?? (categoryParam === "assessment" || categoryParam === "performance_task"
      ? categoryParam
      : undefined);
  const returnTo =
    searchParams.get("returnTo") ?? productDetailHref("courses", slug);

  const { isAuthenticated, isAuthReady } = useAuth();
  const { isPreview, allowSubmission, role } = useQuizSubmission();
  const isTeacherOrOrg = role === "instructor" || role === "organization";
  const coursePath = role === "instructor" ? "teacher" : role === "organization" ? "organization" : "student";
  const courseHref = `/${coursePath}/courses/${encodeURIComponent(slug)}`;

  const quizCacheKey = `${slug}:${quizTarget}:${lessonId}:${contentQuizId ?? "default"}:${stageExamCategory ?? "all"}`;
  const hasServerReview =
    isReview && initialQuizLoad?.mode === "review" ? initialQuizLoad : null;

  const [loadState, setLoadState] = useState<{
    key: string;
    data: CourseQuizLoadResult | null;
  }>(() =>
    hasServerReview
      ? { key: quizCacheKey, data: hasServerReview }
      : { key: "", data: null },
  );

  const hasLoadedQuiz =
    Boolean(hasServerReview) ||
    (isAuthenticated && loadState.key === quizCacheKey);
  const review =
    loadState.data?.mode === "review" ? loadState.data.review : null;
  const isReviewMode = review != null;
  const quiz = isReviewMode
    ? reviewToQuiz({ mode: "review", review })
    : loadState.data?.mode === "active"
      ? loadState.data.quiz
      : null;

  const isQuizLoading =
    !hasServerReview && isAuthReady && isAuthenticated && !hasLoadedQuiz;

  const [selections, setSelections] = useState<Record<number, number>>(() =>
    hasServerReview ? hasServerReview.review.selections : {},
  );
  const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
  const [fileAnswers, setFileAnswers] = useState<Record<number, File>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(() =>
    Boolean(hasServerReview),
  );
  const [result, setResult] = useState<CourseQuizSubmitResult | null>(null);

  useEffect(() => {
    if (!isAuthReady || !isAuthenticated) return;
    if (loadState.key === quizCacheKey) return;
    if (hasServerReview) return;

    let cancelled = false;

    async function loadQuiz() {
      const nextLoad = await getCourseQuizClient(
        slug,
        lessonId,
        quizTarget,
        quizTarget === "stageExam" ? stageExamCategory : undefined,
        contentQuizId,
      );

      if (cancelled) return;

      setLoadState({ key: quizCacheKey, data: nextLoad });

      if (nextLoad?.mode === "review") {
        setSelections(nextLoad.review.selections);
        setIsSubmitted(true);
      }
    }

    void loadQuiz();

    return () => {
      cancelled = true;
    };
  }, [
    hasServerReview,
    isAuthenticated,
    isAuthReady,
    lessonId,
    quizTarget,
    contentQuizId,
    loadState.key,
    quizCacheKey,
    slug,
    stageExamCategory,
  ]);

  const totalQuestions = quiz?.questions.length ?? 0;
  const performanceQuestions = quiz?.questions.filter((question) => question.category === "performance_task") ?? [];
  const hasPerformanceTasks = performanceQuestions.length > 0;
  const performanceAttempt = result?.attempt ?? review?.attempt ?? quiz?.lastAttempt ?? null;
  const rejectedAttempt =
    !isReviewMode && !isSubmitted && quiz?.lastAttempt?.status === "rejected"
      ? quiz.lastAttempt
      : null;
  const isPendingReview = Boolean(
    performanceAttempt?.needsReview || performanceAttempt?.status === "pending",
  );
  const pendingReviewResult: CourseQuizSubmitResult | null = isPendingReview
    ? result?.attempt?.needsReview || result?.attempt?.status === "pending"
      ? result
      : {
          passed: false,
          score: 0,
          correctAnswers: 0,
          wrongAnswers: 0,
          totalQuestions: performanceAttempt?.questions.length ?? 0,
          passingPercentage: quiz?.passingPercentage ?? 0,
          message: performanceAttempt?.feedback ?? "تم استلام إجاباتك، وهي الآن قيد مراجعة المعلم.",
          attempt: performanceAttempt,
          submittedQuestions: performanceAttempt?.questions ?? [],
        }
    : null;
  const allAnswered =
    quiz != null &&
    quiz.questions.every((question) => {
      if (question.type === "choice") return selections[question.id] != null;
      if (question.type === "essay") return Boolean(textAnswers[question.id]?.trim());
      if (["image", "audio", "video", "file"].includes(question.type)) {
        return fileAnswers[question.id] != null;
      }
      return false;
    });

  const breadcrumbs = useMemo(
    () => [
      { label: "برامجي", href: role === "instructor" ? "/teacher" : "/profile?tab=programs" },
      { label: courseTitle, href: returnTo },
      { label: isReviewMode ? "مراجعة الاختبار" : stageTitle },
    ],
    [courseTitle, isReviewMode, returnTo, stageTitle, role],
  );

  function handleSelectAnswer(questionId: number, answerId: number) {
    if (isSubmitted || isReviewMode || isTeacherOrOrg) return;

    setSelections((current) => ({
      ...current,
      [questionId]: answerId,
    }));
  }

  async function handleSubmit() {
    if (!allowSubmission()) return;
    if (!quiz || !allAnswered || isSubmitted || isReviewMode) return;

    const payload: CourseQuizAnswerPayload[] = quiz.questions.map((question) => ({
      question_id: question.id,
      ...(question.type === "choice" ? { answer_id: selections[question.id] } : {}),
      ...(question.type === "essay" ? { text_answer: textAnswers[question.id] } : {}),
      ...(question.requiresStudentUpload
        ? {
            file: fileAnswers[question.id],
            ...(question.type === "image" ||
            question.type === "audio" ||
            question.type === "video" ||
            question.type === "file"
              ? { media_type: question.type }
              : {}),
          }
        : {}),
    }));

    setIsSubmitting(true);
    const submitResult = await submitCourseQuizClient(
      slug,
      lessonId,
      payload,
      quizTarget,
      quizTarget === "stageExam" ? stageExamCategory : undefined,
      contentQuizId,
    );
    setIsSubmitting(false);

    if (!submitResult) {
      setResult({
        passed: false,
        score: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        totalQuestions,
        passingPercentage: quiz.passingPercentage,
        message: "تعذر إرسال الإجابات. حاول مرة أخرى.",
        attempt: null,
        submittedQuestions: [],
      });
      return;
    }

    setIsSubmitted(true);

    // Keep the backend's counts and score intact; this is the result shown to the student.
    setResult(submitResult);
  }

  function handleRetake() {
    setSelections({});
    setTextAnswers({});
    setFileAnswers({});
    setIsSubmitted(false);
    setResult(null);
  }

  return (
    <>
      <PageHeader
        title={CATEGORY_META.courses.label}
        breadcrumbs={breadcrumbs}
      />

      <div className={pendingReviewResult ? "hidden" : "bg-[#FAFAFA] pb-16 pt-8 md:pt-10"}>
        <div className="container" dir="rtl">
          <div className="rounded-2xl border border-[#E8E8E8] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.05)] md:p-8">
            {!hasServerReview && (!isAuthReady || isQuizLoading) ? (
              <div className="flex min-h-40 items-center justify-center">
                <BookLoader label="جارٍ تحميل الاختبار" />
              </div>
            ) : !hasServerReview && !isAuthenticated ? (
              <div>
                <p className="text-sm text-[#454545]">
                  يجب تسجيل الدخول للوصول إلى اختبار الدرس.
                </p>
                <Button asChild className="mt-4 h-11 px-6">
                  <Link href="/login">تسجيل الدخول</Link>
                </Button>
              </div>
            ) : !quiz || quiz.questions.length === 0 ? (
              <div>
                <p className="text-sm text-[#454545]">
                  {isReview
                    ? "تعذر تحميل نتيجة الاختبار."
                    : "تعذر تحميل اختبار هذا الدرس."}
                </p>
                <Button asChild variant="outline" className="mt-4 h-11 px-6">
                  <Link href={returnTo}>العودة إلى البرنامج</Link>
                </Button>
              </div>
            ) : (
              <>
                {quiz.questions.length > 0 ? <>
                {isReviewMode && review ? (
                  quizTarget !== "lesson" ? (
                    <div className="mb-6 rounded-xl border border-[#dce7e3] bg-white p-4 shadow-sm sm:p-5 mt-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex shrink-0 items-center gap-5 rounded-lg border border-[#e1ebe7] bg-[#f5faf8] px-4 py-3 text-center">
                        <div><span className="block text-[10px] text-[#69726f]">النسبة</span><b className="text-base text-[#087c6b]">{review.score}%</b></div>
                        <span className="h-8 w-px bg-[#d5e2dd]" />
                        <div><span className="block text-[10px] text-[#69726f]">الدرجة النهائية</span><b className="text-base text-[#087c6b]">{review.correctAnswers} / {review.totalQuestions}</b></div>
                      </div>
                      <div className="text-right">
                        <div className="flex flex-wrap items-center justify-start gap-2 sm:justify-end">
                          <h2 className="text-sm font-bold text-[#181d1c]">نتيجة الاختبار</h2>
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${review.passed ? "bg-[#d9f6e7] text-[#087c55]" : "bg-[#fde7e5] text-[#a42b2b]"}`}>
                            {review.passed ? "تم التصحيح · ناجح" : "تمت المراجعة"}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#69726f]">{review.message || "تم تصحيح إجاباتك، ويمكنك مراجعة التفاصيل بالأسفل."}</p>
                      </div>
                    </div>
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#e7efeb]" role="progressbar" aria-label="نتيجة الاختبار" aria-valuemin={0} aria-valuemax={100} aria-valuenow={review.score}>
                      <span className="block h-full rounded-full bg-[#008075]" style={{ width: `${Math.max(0, Math.min(100, review.score))}%` }} />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                      <span className="text-[#69726f]">الحد الأدنى للنجاح: {review.passingPercentage}%</span>
                      <span className="flex gap-2 font-medium">
                        <span className="rounded-full bg-[#d9f6e7] px-2.5 py-1 text-[#087c55]">✓ {review.correctAnswers} إجابات صحيحة</span>
                        <span className="rounded-full bg-[#fde7e5] px-2.5 py-1 text-[#a42b2b]">× {Math.max(0, review.totalQuestions - review.correctAnswers)} إجابات خاطئة</span>
                      </span>
                    </div>
                  </div>
                  ) : null
                ) : (
                  <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-[#454545]">
                      يتكون الاختبار من {totalQuestions} أسئلة
                    </p>
                    <p className="text-sm text-[#454545]">
                      {isTeacherOrOrg
                        ? "وضع المعاينة: يمكنك استعراض الأسئلة فقط دون إرسال إجابات."
                        : `لتجاوز الاختبار عليك الحصول على ${quiz.passingPercentage}% على الأقل`}
                    </p>
                  </div>
                )}

                <div className="mt-6 flex items-center justify-between gap-4">
                  <span className="rounded-full bg-[#E0F5F3] px-3 py-1 text-xs font-medium text-primary">
                    {totalQuestions} أسئلة
                  </span>
                  <h1 className="text-xl font-bold text-black">{quiz.title}</h1>
                </div>

                {rejectedAttempt ? (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-[#f1c4bf] bg-[#fff0ee] p-4 text-right text-sm text-[#8f2424]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#fde7e5] px-3 py-0.5 text-xs font-bold text-[#a42b2b]">
                        {rejectedAttempt.statusLabel || "تم رفض الإجابة"}
                      </span>
                      <span className="font-bold">
                        تم رفض إجابتك السابقة، يرجى تعديلها وإعادة الإرسال
                      </span>
                    </div>
                    {rejectedAttempt.feedback ? (
                      <p className="mt-2 leading-7">
                        ملاحظة المراجع: {rejectedAttempt.feedback}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-8 flex flex-col gap-6">
                  {quiz.questions.map((question, index) => {
                    const previousQuestion = rejectedAttempt?.questions.find(
                      (q) => q.id === question.id,
                    );
                    const showQuestionRejection = Boolean(
                      rejectedAttempt &&
                        previousQuestion &&
                        (Boolean(previousQuestion.adminComment) ||
                          previousQuestion.requiresStudentUpload ||
                          previousQuestion.type === "essay" ||
                          (previousQuestion.type === "choice" &&
                            previousQuestion.answers.some(
                              (a) => a.isSelected && !a.isCorrect,
                            ))),
                    );

                    return (
                    <div
                      key={question.id}
                      dir="rtl"
                      className={`flex flex-col gap-4 rounded-2xl border bg-white p-5 shadow-[0_1px_1px_rgba(0,0,0,0.05)] md:gap-5 md:p-6 ${
                        showQuestionRejection
                          ? "border-[#f1c4bf]"
                          : "border-[#e1e9e6]"
                      }`}
                    >
                      <div className="flex flex-col items-start gap-1 text-right">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-xs font-semibold text-[#00655c]">
                            السؤال {index + 1} • {question.category === "performance_task" ? "مهمة أدائية" : "اختبار تقييمي"} • {question.typeLabel || (question.type === "choice" ? "اختيار من متعدد" : "سؤال مقالي")}
                          </p>
                          {showQuestionRejection ? (
                            <span className="rounded-full bg-[#fde7e5] px-2.5 py-0.5 text-[11px] font-bold text-[#a42b2b]">
                              الإجابة السابقة مرفوضة
                            </span>
                          ) : null}
                        </div>
                        {shouldShowQuizText(question.text) ? (
                          <p className="text-xl font-bold leading-9 text-[#181d1c] md:text-2xl">
                            {question.text}
                          </p>
                        ) : null}
                      </div>
                      {showQuestionRejection ? (
                        <div className="rounded-xl border border-[#f1c4bf] bg-[#fff5f4] p-3.5 text-right text-xs leading-6 text-[#8f2424]">
                          {previousQuestion?.adminComment ? (
                            <p className="font-semibold">
                              سبب الرفض / ملاحظة المراجع:{" "}
                              {previousQuestion.adminComment}
                            </p>
                          ) : (
                            <p className="font-semibold">
                              تم رفض هذه الإجابة، يرجى إعادة إرسالها.
                            </p>
                          )}
                          {previousQuestion?.submittedText ? (
                            <p className="mt-1 text-[#53625d]">
                              إجابتك السابقة: {previousQuestion.submittedText}
                            </p>
                          ) : null}
                          {previousQuestion?.submittedFile ? (
                            <a
                              href={`/api/course-file?url=${encodeURIComponent(previousQuestion.submittedFile)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 inline-block font-semibold text-primary underline"
                            >
                              عرض الملف المرفق سابقاً
                            </a>
                          ) : null}
                        </div>
                      ) : null}
                      {question.image ? (
                        <Image
                          src={question.image}
                          alt={question.text}
                          width={100}
                          height={100}
                          className={quizImageClassName}
                        />
                      ) : null}

                      <div className="flex flex-col gap-4">
                        {question.type === "choice" ? question.answers.map((answer) => {
                          const isSelected =
                            selections[question.id] === answer.id ||
                            (isReviewMode && answer.isSelected === true);
                          const state = getAnswerState(
                            isSubmitted,
                            isSelected,
                            answer.isCorrect,
                          );

                          return (
                            <label
                              key={answer.id}
                              dir="rtl"
                              className={`flex w-full items-center gap-4 rounded-xl border border-[#bdc9c6] px-4 py-4 text-right text-base text-[#181d1c] transition-colors ${
                                isSubmitted || isReviewMode || isTeacherOrOrg
                                  ? "cursor-default"
                                  : "cursor-pointer"
                              } ${answerStateClasses[state]}`}
                            >
                              <input
                                type="radio"
                                name={`question-${question.id}`}
                                value={answer.id}
                                checked={isSelected}
                                disabled={isSubmitted || isReviewMode || isTeacherOrOrg}
                                onChange={() =>
                                  handleSelectAnswer(question.id, answer.id)
                                }
                                className="size-4 shrink-0 accent-primary disabled:opacity-70"
                              />
                              {answer.image ? (
                                <Image
                                  src={answer.image}
                                  alt=""
                                  width={100}
                                  height={100}
                                  className={quizImageClassName}
                                />
                              ) : null}
                              {shouldShowQuizText(answer.text) ? (
                                <span className="flex-1">{answer.text}</span>
                              ) : (
                                <span className="flex-1" />
                              )}
                              {isSubmitted ? (
                                answer.isCorrect ? (
                                  <Check
                                    className="size-5 shrink-0 text-[#22A06B]"
                                    aria-label="إجابة صحيحة"
                                  />
                                ) : isSelected ? (
                                  <X
                                    className="size-5 shrink-0 text-[#E34949]"
                                    aria-label="إجابة خاطئة"
                                  />
                                ) : null
                              ) : null}
                            </label>
                          );
                        }) : null}
                        {!isReviewMode && !isSubmitted && !isTeacherOrOrg && question.type === "essay" && !question.requiresStudentUpload ? (
                          <textarea
                            value={textAnswers[question.id] ?? ""}
                            onChange={(event) => setTextAnswers((current) => ({ ...current, [question.id]: event.target.value }))}
                            maxLength={5000}
                            rows={5}
                            placeholder="اكتب إجابتك هنا"
                            aria-label={`إجابة السؤال ${index + 1}`}
                            className="w-full rounded-lg border border-[#d9e5e4] bg-white p-4 text-right text-sm text-[#434847] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                          />
                        ) : null}
                        {isTeacherOrOrg && question.type === "essay" && !question.requiresStudentUpload ? (
                          <div className="rounded-xl border border-[#e1e9e6] bg-[#f8faf9] p-4 text-right text-sm text-[#53625d]">
                            {question.studentHint ? (
                              <p className="mb-1 font-medium text-[#181d1c]">{question.studentHint}</p>
                            ) : null}
                            <p>سؤال مقالي — يجيب الطالب كتابياً (وضع المعاينة فقط).</p>
                          </div>
                        ) : null}
                        {isReviewMode && question.type === "essay" ? (
                          <div className="rounded-lg border border-[#d9e5e4] bg-[#f6faf9] p-4 text-right text-sm leading-7 text-[#434847]">
                            {question.submittedText || "لم يتم حفظ إجابة نصية لهذه المحاولة."}
                          </div>
                        ) : null}
                        {isTeacherOrOrg && question.requiresStudentUpload ? (
                          <div className="rounded-xl border border-[#e1e9e6] bg-[#f8faf9] p-4 text-right text-sm text-[#53625d]">
                            {question.studentHint ? (
                              <p className="mb-1 font-medium text-[#181d1c]">{question.studentHint}</p>
                            ) : null}
                            <p>
                              نوع الإجابة المطلوبة من الطالب: {question.typeLabel || "ملف مرفق"} (وضع المعاينة فقط — لا يمكن رفع إجابات).
                            </p>
                          </div>
                        ) : null}
                        {!isReviewMode && !isSubmitted && !isTeacherOrOrg && question.requiresStudentUpload ? (
                          question.type === "audio" ? (
                            <AudioRecorder
                              questionId={question.id}
                              file={fileAnswers[question.id]}
                              maxKilobytes={question.upload?.maxKilobytes ?? 20480}
                              onFileChange={(file) => setFileAnswers((current) => {
                                const next = { ...current };
                                if (file) next[question.id] = file;
                                else delete next[question.id];
                                return next;
                              })}
                            />
                          ) : (
                            <div className="rounded-xl border-2 border-dashed border-[#d9e5e4] bg-[#f6faf9] p-6 text-right">
                              {question.studentHint ? <p className="mb-4 text-sm text-[#454545]">{question.studentHint}</p> : null}
                              <label htmlFor={`quiz-upload-${question.id}`} className="mb-2 block text-sm font-semibold text-[#181d1c]">{question.typeLabel || "أرفق إجابتك"}</label>
                              <input
                                id={`quiz-upload-${question.id}`}
                                type="file"
                                accept={question.upload?.accept}
                                required
                                aria-label={`ملف إجابة السؤال ${index + 1} (${question.typeLabel})`}
                                onChange={(event) => {
                                  const file = event.currentTarget.files?.[0];
                                  if (!file) return;
                                  const maxKilobytes =
                                    question.type === "video"
                                      ? Math.max(question.upload?.maxKilobytes ?? 0, 204800)
                                      : (question.upload?.maxKilobytes ?? 51200);
                                  const maxBytes = maxKilobytes * 1024;
                                  if (file.size > maxBytes) {
                                    event.currentTarget.value = "";
                                    setFileAnswers((current) => { const next = { ...current }; delete next[question.id]; return next; });
                                    return;
                                  }
                                  setFileAnswers((current) => ({ ...current, [question.id]: file }));
                                }}
                                className="block w-full rounded-lg border border-[#d9e5e4] bg-white p-3 text-sm text-[#454545] file:ml-3 file:rounded-lg file:border-0 file:bg-[#E0F5F3] file:px-4 file:py-2 file:font-medium file:text-primary"
                              />
                              {fileAnswers[question.id] ? (
                                <>
                                  <p className="mt-2 text-xs text-[#3e4947]">
                                    {fileAnswers[question.id].name}
                                  </p>
                                  <SelectedMediaPreview
                                    file={fileAnswers[question.id]}
                                    type={question.type}
                                  />
                                </>
                              ) : null}
                              {(question.type === "video" || question.upload?.maxKilobytes) ? (
                                <p className="mt-2 text-xs text-[#717171]">
                                  الحد الأقصى:{" "}
                                  {Math.ceil(
                                    (question.type === "video"
                                      ? Math.max(question.upload?.maxKilobytes ?? 0, 204800)
                                      : question.upload!.maxKilobytes) / 1024,
                                  )}{" "}
                                  ميجابايت
                                </p>
                              ) : null}
                            </div>
                          )
                        ) : null}
                      </div>
                    </div>
                    );
                  })}
                </div>

                {isReviewMode || isTeacherOrOrg ? (
                  <div className="mt-8 flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 min-w-40 px-8"
                      onClick={() => router.push(returnTo)}
                    >
                      العودة لصفحة المرحلة
                    </Button>
                  </div>
                ) : !isSubmitted ? (
                  <div className="mt-8 flex justify-end">
                    <Button
                      type="button"
                      className="h-11 min-w-40 px-8"
                      disabled={(!isPreview && !allAnswered) || isSubmitting}
                      onClick={() => void handleSubmit()}
                    >
                      {isSubmitting ? <><CircularLoader size="sm" className="text-white" label="جارٍ إرسال الاختبار" /> جاري الإرسال...</> : "إنهاء الاختبار"}
                    </Button>
                  </div>
                ) : null}
                </> : null}
              </>
            )}
          </div>
        </div>
      </div>

      {pendingReviewResult ? (
        <QuizResultModal
          result={pendingReviewResult}
          onBack={() => router.push(returnTo)}
          onBackToCourse={() => router.push(courseHref)}
          onReviewStages={() => router.push(returnTo)}
          onRetake={handleRetake}
        />
      ) : isSubmitted && result && !isReviewMode && !hasPerformanceTasks ? (
        <QuizResultModal
          result={result}
          onBack={() => router.push(returnTo)}
          onBackToCourse={() => router.push(courseHref)}
          onReviewStages={() => router.push(returnTo)}
          onRetake={handleRetake}
        />
      ) : null}
    </>
  );
}
