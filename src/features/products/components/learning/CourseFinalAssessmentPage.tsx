"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock3,
  FileQuestion,
  Flag,
  LockKeyhole,
  WifiOff,
} from "lucide-react";

import PageHeader from "@/src/components/PageHeader";
import BookLoader from "@/src/components/BookLoader";
import { Button } from "@/src/components/ui/button";
import {
  getCourseQuizClient,
  submitCourseQuizClient,
  type CourseQuizAnswerPayload,
} from "@/src/features/products/api/getCourseQuizClient";
import { AudioRecorder } from "@/src/features/products/components/quiz/CoursePerformanceTaskView";
import { useQuizSubmission } from "../quiz/useQuizSubmission";
import { useCoursePreview } from "./CoursePreview";
import { SelectedMediaPreview } from "@/src/features/products/components/quiz/SelectedMediaPreview";
import type {
  CourseQuizLoadResult,
  CourseQuizSubmitResult,
  CourseQuizQuestion,
  CourseStage,
} from "@/src/features/products/data/courseStages";
import type { CourseFinalExamSummaryApi } from "@/src/features/products/types/courseStagesApi";

type Props = {
  slug: string;
  title: string;
  stages: CourseStage[];
  finalExam: CourseFinalExamSummaryApi | null;
};

type Answers = {
  choices: Record<number, number>;
  text: Record<number, string>;
  files: Record<number, File>;
};

const emptyAnswers = (): Answers => ({ choices: {}, text: {}, files: {} });

export default function CourseFinalAssessmentPage({ slug, title, stages, finalExam }: Props) {
  const preview = useCoursePreview();
  const { isPreview, allowSubmission } = useQuizSubmission();
  const isReadOnlyPreview = Boolean(preview) || isPreview;
  const courseHref = `/${preview ?? "student"}/courses/${encodeURIComponent(slug)}`;
  const [load, setLoad] = useState<CourseQuizLoadResult | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [answers, setAnswers] = useState<Answers>(emptyAnswers);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flagged, setFlagged] = useState<number[]>([]);
  const [mode, setMode] = useState<"loading" | "intro" | "exam" | "review" | "pending" | "result">("loading");
  const [submitResult, setSubmitResult] = useState<CourseQuizSubmitResult | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<Record<number, string>>({});
  const [online, setOnline] = useState(true);

  const locked = finalExam?.is_locked === true;
  const isPending = finalExam?.needs_review === true;
  const isPreviouslyPassed = finalExam?.is_passed === true;
  const visibleMode = !finalExam?.has_quiz
    ? "intro"
    : isPending
      ? "pending"
      : finalExam.status === "rejected"
        ? "result"
        : locked && !isPreviouslyPassed
          ? "intro"
          : mode;
  const exam = load?.mode === "active" ? load.quiz : null;
  const questions = useMemo(() => exam?.questions ?? [], [exam]);
  const question = questions[currentIndex];
  const answeredCount = useMemo(() => questions.reduce((count, item) => {
    const answered = item.type === "choice"
      ? answers.choices[item.id] != null
      : ["image", "audio", "video", "file"].includes(item.type)
        ? answers.files[item.id] != null
        : Boolean(answers.text[item.id]?.trim());
    return count + Number(answered);
  }, 0), [answers, questions]);

  useEffect(() => {
    const updateOnline = () => setOnline(navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  useEffect(() => {
    if (!finalExam?.has_quiz) {
      return;
    }
    if (isPending) {
      return;
    }
    if (locked && !isPreviouslyPassed && finalExam.status !== "rejected") {
      return;
    }

    let cancelled = false;
    void getCourseQuizClient(slug, finalExam.id, "finalExam").then(async (result) => {
      if (cancelled) return;
      if (!result) {
        setLoadError(true);
        setMode(isPreviouslyPassed ? "result" : "intro");
        return;
      }
      setLoad(result);
      if (result.mode === "review") {
        setSubmitResult({
          passed: result.review.passed,
          score: result.review.score,
          correctAnswers: result.review.correctAnswers,
          wrongAnswers: Math.max(0, result.review.totalQuestions - result.review.correctAnswers),
          totalQuestions: result.review.totalQuestions,
          passingPercentage: result.review.passingPercentage,
          message: result.review.message,
          attempt: result.review.attempt,
          submittedQuestions: result.review.questions,
        });
        setMode("result");
      } else {
        setMode("intro");
      }
    }).catch(() => {
      if (!cancelled) {
        setLoadError(true);
        setMode(isPreviouslyPassed ? "result" : "intro");
      }
    });
    return () => { cancelled = true; };
  }, [finalExam?.has_quiz, finalExam?.id, finalExam?.status, isPending, isPreviouslyPassed, locked, slug]);

  useEffect(() => {
    if (mode !== "exam" || isReadOnlyPreview) return;
    const warnBeforeExit = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeExit);
    return () => window.removeEventListener("beforeunload", warnBeforeExit);
  }, [isReadOnlyPreview, mode]);

  async function submitAnswers() {
    if (!allowSubmission()) return;
    if (!exam || isSubmitting) return;
    setIsSubmitting(true);
    const payload: CourseQuizAnswerPayload[] = exam.questions.map((item) => {
      const answer: CourseQuizAnswerPayload = { question_id: item.id };
      if (answers.choices[item.id] != null) answer.answer_id = answers.choices[item.id];
      if (answers.text[item.id]?.trim()) answer.text_answer = answers.text[item.id];
      if (answers.files[item.id]) {
        answer.file = answers.files[item.id];
        if (
          item.type === "image" ||
          item.type === "audio" ||
          item.type === "video" ||
          item.type === "file"
        ) {
          answer.media_type = item.type;
        }
      }
      return answer;
    });

    try {
      const result = await submitCourseQuizClient(slug, exam.id, payload, "finalExam");
      if (!result) {
        setLoadError(true);
        return;
      }
      setSubmitResult(result);
      setMode("result");
      setConfirmSubmit(false);
    } catch {
      setLoadError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  function updateAnswer<T extends keyof Answers>(key: T, id: number, value: Answers[T][number] | null) {
    setAnswers((previous) => {
      const next = { ...previous[key] } as Record<number, number | string | File>;
      if (value == null || value === "") delete next[id];
      else next[id] = value as number | string | File;
      return { ...previous, [key]: next };
    });
  }

  function handleFileChange(item: CourseQuizQuestion, file: File | null) {
    if (!file) {
      setUploadErrors((previous) => ({ ...previous, [item.id]: "" }));
      updateAnswer("files", item.id, null);
      return;
    }
    const upload = item.upload;
    const maxKilobytes =
      item.type === "video"
        ? Math.max(upload?.maxKilobytes ?? 0, 204800)
        : upload?.maxKilobytes;
    if (maxKilobytes && file.size > maxKilobytes * 1024) {
      setUploadErrors((previous) => ({ ...previous, [item.id]: `حجم الملف أكبر من الحد المسموح (${Math.ceil(maxKilobytes / 1024)} ميجابايت).` }));
      return;
    }
    const extension = file.name.split(".").pop()?.toLowerCase();
    const allowed = upload?.mimes ?? [];
    const matchesMime = allowed.length === 0 || allowed.some((mime) => file.type === mime || file.type.startsWith(`${mime}/`));
    const matchesExtension = allowed.length === 0 || (extension != null && allowed.some((mime) => mime.toLowerCase() === extension || mime.toLowerCase() === `.${extension}`));
    if (!matchesMime && !matchesExtension) {
      setUploadErrors((previous) => ({ ...previous, [item.id]: "نوع الملف غير مدعوم حسب متطلبات هذا السؤال." }));
      return;
    }
    setUploadErrors((previous) => ({ ...previous, [item.id]: "" }));
    updateAnswer("files", item.id, file);
  }

  return (
    <div className="min-h-screen bg-[#fafafa] pb-12" dir="rtl">
      <PageHeader
        title="التقويم النهائي الشامل"
        breadcrumbs={[{ label: "برامجي", href: preview === "teacher" ? "/teacher" : "/profile?tab=programs" }, { label: title, href: courseHref }, { label: "التقويم النهائي الشامل" }]}
      />
      <main className="container mx-auto max-w-[1320px] px-4 pb-8 pt-12 sm:px-7 sm:pt-14 xl:px-10">
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#d8e0dd] bg-white px-4 py-3 text-sm">
          <span className="truncate text-[#64716d]">{title}</span>
          <Link href={courseHref} className="shrink-0 font-semibold text-[#00655c] hover:underline">العودة للمساق</Link>
        </div>

        {visibleMode === "loading" ? (
          <section className="rounded-2xl border border-[#d8e0dd] bg-white p-10 text-center" aria-live="polite">
            <BookLoader label="جارٍ تحميل التقويم النهائي" />
          </section>
        ) : null}

        {visibleMode === "pending" ? (
          <StatusCard icon={<Clock3 className="size-7" />} tone="pending" title="تم تسليم التقويم النهائي، وهو قيد المراجعة" message={finalExam?.feedback || "ستظهر النتيجة النهائية بعد انتهاء المعلم من مراجعة إجاباتك."} certificateHref={`/student/certificates/${encodeURIComponent(slug)}`} certificateActionLabel="عرض حالة المراجعة" showCertificateAction courseHref={courseHref} />
        ) : null}

        {visibleMode === "result" ? (() => {
          const finalAnswers =
            (submitResult?.submittedQuestions?.length
              ? submitResult.submittedQuestions
              : exam?.lastAttempt?.questions) ?? [];
          const totalQ =
            submitResult?.totalQuestions ??
            (finalAnswers.length > 0 ? finalAnswers.length : undefined);
          const computedCorrect =
            submitResult?.correctAnswers ??
            (finalAnswers.length > 0
              ? finalAnswers.reduce((acc, q) => {
                  if (q.type === "choice") {
                    return acc + (q.answers.some((a) => a.isSelected && a.isCorrect) ? 1 : 0);
                  }
                  return acc + (q.adminComment ? 0 : exam?.lastAttempt?.passed ? 1 : 0);
                }, 0)
              : undefined);
          const computedScore =
            submitResult?.score ??
            (computedCorrect != null && totalQ != null && totalQ > 0
              ? Math.round((computedCorrect / totalQ) * 100)
              : undefined);

          return (
          <div className="space-y-6">
            <StatusCard
              icon={submitResult?.passed || isPreviouslyPassed ? <Award className="size-8" /> : <ClipboardCheck className="size-8" />}
              tone={submitResult?.attempt?.needsReview || isPending ? "pending" : submitResult?.passed || isPreviouslyPassed ? "passed" : "failed"}
              title={submitResult?.attempt?.needsReview || isPending ? "تم تسليم التقويم النهائي، وهو قيد المراجعة" : submitResult?.passed || isPreviouslyPassed ? "أحسنت، اجتزت التقويم النهائي" : "نتيجة التقويم النهائي"}
              message={submitResult?.attempt?.feedback || finalExam?.feedback || (submitResult?.passed || isPreviouslyPassed ? "تم اعتماد اجتيازك للمساق." : finalExam?.status_label || "تعذر تحميل تفاصيل النتيجة من الخادم.")}
              score={computedScore}
              passing={submitResult?.passingPercentage ?? exam?.passingPercentage}
              correctAnswers={computedCorrect}
              totalQuestions={totalQ}
              showCertificateAction={Boolean(submitResult?.attempt?.needsReview || isPending || ((submitResult?.passed || isPreviouslyPassed) && !submitResult?.attempt?.needsReview))}
              certificateHref={`/student/certificates/${encodeURIComponent(slug)}`}
              certificateActionLabel={submitResult?.attempt?.needsReview || isPending ? "عرض حالة المراجعة" : "عرض حالة الشهادة"}
              courseHref={courseHref}
            />
            {finalAnswers.length > 0 ? (
                <section className="mx-auto w-full max-w-4xl rounded-2xl border border-[#d8e0dd] bg-white p-5 shadow-sm sm:p-8">
                  <h2 className="text-lg font-bold text-[#181d1c]">الإجابات النهائية</h2>
                  <div className="mt-4 space-y-4">
                    {finalAnswers.map((item, idx) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#e1e9e6] bg-[#f8faf9] p-4 text-right"
                      >
                        <p className="text-xs font-semibold text-[#087c6b]">
                          السؤال {idx + 1} · {item.typeLabel || item.type}
                        </p>
                        <p className="mt-1 text-base font-bold text-[#181d1c]">
                          {item.text}
                        </p>

                        {item.type === "choice" ? (
                          <div className="mt-3 space-y-2">
                            {item.answers.map((ans) => (
                              <div
                                key={ans.id}
                                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                                  ans.isCorrect
                                    ? "border-[#a9dfc9] bg-[#e8f8f1] text-[#07583e]"
                                    : ans.isSelected
                                      ? "border-[#f1c4bf] bg-[#fff0ee] text-[#8f2424]"
                                      : "border-[#e1e9e6] bg-white text-[#53625d]"
                                }`}
                              >
                                <span>{ans.text}</span>
                                <span className="text-xs font-semibold">
                                  {ans.isCorrect
                                    ? "الإجابة الصحيحة"
                                    : ans.isSelected
                                      ? "إجابتك"
                                      : ""}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : item.submittedText ? (
                          <div className="mt-3 rounded-lg border border-[#e1e9e6] bg-white p-3 text-sm leading-7 text-[#3e4947]">
                            {item.submittedText}
                          </div>
                        ) : item.submittedFile ? (
                          <div className="mt-3">
                            {item.type === "audio" ? (
                              <audio controls preload="metadata" src={item.submittedFile} className="w-full" />
                            ) : item.type === "video" ? (
                              <video controls preload="metadata" src={item.submittedFile} className="max-h-72 w-full rounded-lg bg-black" />
                            ) : (
                              <a
                                href={`/api/course-file?url=${encodeURIComponent(item.submittedFile)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087c6b] underline"
                              >
                                عرض الملف المرسل
                              </a>
                            )}
                          </div>
                        ) : null}

                        {item.adminComment ? (
                          <p className="mt-3 rounded-lg border border-[#f1c4bf] bg-[#fff0ee] px-3 py-2 text-xs leading-6 text-[#8f2424]">
                            ملاحظة المراجع: {item.adminComment}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
            ) : null}
          </div>
          );
        })() : null}

        {visibleMode === "intro" ? (
          !finalExam?.has_quiz ? (
            <StatusCard icon={<AlertTriangle className="size-7" />} tone="failed" title="لا يوجد تقويم نهائي مُضاف لهذا المساق" message="لم يرسل الخادم تقويمًا نهائيًا لهذا المساق حتى الآن." courseHref={courseHref} />
          ) :
          locked ? (
            <LockedCard title={title} finalExam={finalExam} stages={stages} courseHref={courseHref} />
          ) : !exam ? (
            <StatusCard icon={<AlertTriangle className="size-7" />} tone="failed" title="تعذر تحميل التقويم النهائي" message={loadError ? "حدث خطأ أثناء الاتصال بالخادم. حدّث الصفحة وحاول مرة أخرى." : "لا توجد أسئلة متاحة لهذا التقويم حالياً."} courseHref={courseHref} />
          ) : (
            <section className="rounded-2xl border border-[#d8e0dd] bg-white p-5 shadow-sm sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#e8f4ef] text-[#087c6b]"><FileQuestion className="size-7" /></span>
                <div>
                  <p className="text-sm font-semibold text-[#087c6b]">
                    {isReadOnlyPreview ? "معاينة التقويم النهائي" : "الخطوة الأخيرة للحصول على الشهادة"}
                  </p>
                  <h1 className="mt-1 text-xl font-bold text-[#181d1c] sm:text-2xl">{exam.title} · {title}</h1>
                </div>
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <StatCard value={String(exam.totalQuestions)} label="سؤالاً شاملاً" />
                <StatCard value={`${exam.passingPercentage}%`} label="درجة الاجتياز" />
              </div>
              <div className="mt-5 rounded-xl border border-[#d8e0dd] bg-[#f5f8f6] p-5">
                <h2 className="font-bold text-[#202724]">تعليمات التقويم</h2>
                <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-[#53625d]">
                  <li>أجب عن الأسئلة حسب نوع كل سؤال.</li>
                  <li>تأكد من استقرار اتصال الإنترنت قبل التسليم.</li>
                  <li>تُعتمد النتيجة ويُصدر إثبات الإتمام من الخادم عند استحقاقه.</li>
                </ul>
              </div>
              {exam.lastAttempt?.status === "rejected" ||
              finalExam?.status === "rejected" ? (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-[#f1c4bf] bg-[#fff0ee] p-4 text-sm leading-7 text-[#8f2424]"
                >
                  <p className="font-bold">
                    تم رفض إجابتك السابقة، يرجى مراجعة الملاحظات وإعادة التقديم
                  </p>
                  {exam.lastAttempt?.feedback || finalExam?.feedback ? (
                    <p className="mt-1">
                      ملاحظة المراجع:{" "}
                      {exam.lastAttempt?.feedback || finalExam?.feedback}
                    </p>
                  ) : null}
                </div>
              ) : null}
              {loadError ? <p role="alert" className="mt-4 text-sm text-[#a42323]">لم يكتمل تحميل التقويم. يمكنك إعادة المحاولة بتحديث الصفحة.</p> : null}
              <Button type="button" className="mt-6 h-12 w-full rounded-xl bg-[#087c6b] text-base text-white hover:bg-[#00655c]" onClick={() => { setAnswers(emptyAnswers()); setCurrentIndex(0); setMode("exam"); }}>
                {isReadOnlyPreview ? "معاينة أسئلة التقويم النهائي" : "ابدأ التقويم النهائي الآن"}
              </Button>
            </section>
          )
        ) : null}

        {visibleMode === "exam" && exam && question ? (
          <div className="space-y-4">
            {!online ? <div role="status" className="flex items-center gap-2 rounded-xl border border-[#e0b261] bg-[#fff4df] p-4 text-sm text-[#704800]"><WifiOff className="size-5 shrink-0" />انقطع الاتصال. إجاباتك الحالية محفوظة ما دامت هذه الصفحة مفتوحة؛ لن نرسلها تلقائيًا دون اتصال.</div> : null}
            <section className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
              <div className="rounded-2xl border border-[#d8e0dd] bg-white p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#087c6b]">السؤال {currentIndex + 1} من {questions.length}</p>
                    <h1 className="mt-1 text-lg font-bold">التقويم النهائي · {title}</h1>
                  </div>
                  <span className="rounded-full bg-[#edf5f2] px-3 py-1 text-xs text-[#00655c]">{question.typeLabel}</span>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#e3ebe7]"><span className="block h-full bg-[#087c6b]" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} /></div>
                <div className="mt-4 flex flex-wrap gap-2" aria-label="التنقل حسب نوع السؤال">{Array.from(new Set(questions.map((item) => item.type))).map((type) => { const firstIndex = questions.findIndex((item) => item.type === type); const item = questions[firstIndex]; return <button key={type} type="button" onClick={() => setCurrentIndex(firstIndex)} className="rounded-full border border-[#c6d7d1] px-3 py-1 text-xs text-[#00655c] hover:bg-[#edf5f2]">{item.typeLabel} · {questions.filter((candidate) => candidate.type === type).length}</button>; })}</div>
                <article className="mt-5 rounded-xl border border-[#d8e0dd] p-4 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base font-bold leading-8">{question.text}</h2>
                    {!isReadOnlyPreview ? (
                      <button type="button" onClick={() => setFlagged((list) => list.includes(question.id) ? list.filter((id) => id !== question.id) : [...list, question.id])} className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-2 text-xs ${flagged.includes(question.id) ? "border-[#d48b27] bg-[#fff4df] text-[#8a5600]" : "border-[#d8e0dd] text-[#53625d]"}`} aria-pressed={flagged.includes(question.id)}><Flag className="size-3.5" /> مراجعة</button>
                    ) : null}
                  </div>
                  {question.image ? <img src={question.image} alt="" className="mt-4 max-h-72 rounded-xl object-contain" /> : null}
                  {(() => {
                    if (exam.lastAttempt?.status !== "rejected") return null;
                    const previousQuestion = exam.lastAttempt.questions.find(
                      (q) => q.id === question.id,
                    );
                    if (!previousQuestion) return null;
                    const isQuestionRejected = Boolean(
                      Boolean(previousQuestion.adminComment) ||
                        previousQuestion.requiresStudentUpload ||
                        previousQuestion.type === "essay" ||
                        (previousQuestion.type === "choice" &&
                          previousQuestion.answers.some(
                            (a) => a.isSelected && !a.isCorrect,
                          )),
                    );
                    if (!isQuestionRejected) {
                      return null;
                    }
                    return (
                      <div className="mt-4 rounded-xl border border-[#f1c4bf] bg-[#fff5f4] p-3.5 text-xs leading-6 text-[#8f2424]">
                        <p className="font-bold">
                          الإجابة السابقة مرفوضة
                        </p>
                        {previousQuestion.adminComment ? (
                          <p className="mt-1">
                            سبب الرفض / ملاحظة المراجع:{" "}
                            {previousQuestion.adminComment}
                          </p>
                        ) : null}
                      </div>
                    );
                  })()}
                  {question.type === "choice" ? (
                    <fieldset className="mt-5 space-y-3"><legend className="sr-only">اختيارات السؤال</legend>{question.answers.map((answer) => <label key={answer.id} className={`flex items-center gap-3 rounded-xl border p-4 ${isReadOnlyPreview ? "cursor-default" : "cursor-pointer"} ${!isReadOnlyPreview && answers.choices[question.id] === answer.id ? "border-[#087c6b] bg-[#eff7f3]" : "border-[#d8e0dd]"}`}><input type="radio" name={`question-${question.id}`} checked={!isReadOnlyPreview && answers.choices[question.id] === answer.id} disabled={isReadOnlyPreview} onChange={() => { if (!isReadOnlyPreview) updateAnswer("choices", question.id, answer.id); }} className="accent-[#087c6b] disabled:opacity-70" /><span>{answer.text}</span>{answer.image ? <img src={answer.image} alt="" className="size-12 rounded object-cover" /> : null}</label>)}</fieldset>
                  ) : isReadOnlyPreview ? (
                    <div className="mt-5 rounded-xl border border-[#e1e9e6] bg-[#f8faf9] p-4 text-right text-sm text-[#53625d]">
                      {question.studentHint ? <p className="mb-1 font-medium text-[#181d1c]">{question.studentHint}</p> : null}
                      <p>
                        {["image", "audio", "video", "file"].includes(question.type)
                          ? `نوع الإجابة المطلوبة من الطالب: ${question.typeLabel || question.type} (وضع المعاينة فقط — لا يمكن رفع إجابات).`
                          : "سؤال مقالي — يجيب الطالب كتابياً (وضع المعاينة فقط)."}
                      </p>
                    </div>
                  ) : question.type === "image" || question.type === "audio" || question.type === "video" || question.type === "file" ? (
                    <div className="mt-5">{question.type === "audio" ? <AudioRecorder questionId={question.id} file={answers.files[question.id]} maxKilobytes={question.upload?.maxKilobytes ?? 51200} externalError={uploadErrors[question.id]} onFileChange={(file) => handleFileChange(question, file)} /> : <label className="block rounded-xl border border-dashed border-[#9fbdb2] bg-[#f5f8f6] p-5 text-sm"><span className="mb-3 block font-semibold text-[#00655c]">{question.studentHint || "ارفع ملف الإجابة"}</span><input type="file" accept={question.upload?.accept} onChange={(event) => handleFileChange(question, event.target.files?.[0] ?? null)} className="block w-full text-sm" />{answers.files[question.id] ? <><span className="mt-2 block text-xs text-[#53625d]">{answers.files[question.id].name}</span><SelectedMediaPreview file={answers.files[question.id]} type={question.type} /></> : null}{uploadErrors[question.id] ? <span role="alert" className="mt-2 block text-xs text-[#a42323]">{uploadErrors[question.id]}</span> : null}</label>}</div>
                  ) : <textarea value={answers.text[question.id] ?? ""} onChange={(event) => updateAnswer("text", question.id, event.target.value)} rows={6} maxLength={5000} placeholder="اكتب إجابتك هنا" className="mt-5 w-full resize-y rounded-xl border border-[#bdc9c6] p-4 text-sm outline-none focus:border-[#087c6b]" />}
                </article>
                <div className="mt-5 flex flex-wrap justify-between gap-3">
                  <Button type="button" variant="outline" disabled={currentIndex === 0} onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}><ArrowRight className="ms-2 size-4" />السابق</Button>
                  {currentIndex < questions.length - 1 ? <Button type="button" className="bg-[#087c6b] text-white hover:bg-[#00655c]" onClick={() => setCurrentIndex((index) => Math.min(questions.length - 1, index + 1))}>التالي<ArrowLeft className="me-2 size-4" /></Button> : isReadOnlyPreview ? <Link href={courseHref} className="inline-flex h-10 items-center justify-center rounded-md bg-[#087c6b] px-4 text-sm font-medium text-white transition-colors hover:bg-[#00655c]">العودة للمساق</Link> : <Button type="button" className="bg-[#087c6b] text-white hover:bg-[#00655c]" onClick={() => setMode("review")}>مراجعة الإجابات</Button>}
                </div>
              </div>
              <aside className="h-fit rounded-2xl border border-[#d8e0dd] bg-white p-4 sm:p-5">
                <h2 className="font-bold">التنقل بين الأسئلة</h2>
                <p className="mt-1 text-xs text-[#64716d]">
                  {isReadOnlyPreview ? `عدد الأسئلة: ${questions.length} (وضع المعاينة)` : `تمت الإجابة عن ${answeredCount} من ${questions.length}`}
                </p>
                <div className="mt-4 grid grid-cols-5 justify-items-center gap-x-1 gap-y-2">
                  {questions.map((item, index) => {
                    const answered = !isReadOnlyPreview && (item.type === "choice"
                      ? answers.choices[item.id] != null
                      : ["image", "audio", "video", "file"].includes(item.type)
                        ? Boolean(answers.files[item.id])
                        : Boolean(answers.text[item.id]?.trim()));
                    const isFlagged = !isReadOnlyPreview && flagged.includes(item.id);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCurrentIndex(index)}
                        aria-label={`الانتقال للسؤال ${index + 1}`}
                        className={`relative flex size-14 items-center justify-center rounded-lg border text-sm font-semibold ${index === currentIndex ? "border-[#087c6b] bg-[#087c6b] text-white" : isFlagged ? "border-[#d48b27] bg-[#fff4df] text-[#8a5600]" : answered ? "border-[#a9dfc9] bg-[#e8f8f1] text-[#07583e]" : "border-[#d8e0dd] bg-white text-[#64716d]"}`}
                      >
                        {index + 1}
                        {isFlagged ? <Flag className="absolute end-1 top-1 size-2.5 fill-[#d48b27] text-[#d48b27]" /> : null}
                      </button>
                    );
                  })}
                </div>
                {!isReadOnlyPreview ? (
                  <>
                    <div className="mt-4 space-y-2 text-xs text-[#64716d]"><Legend icon={<CheckCircle2 className="size-3.5 text-[#087c6b]" />} label="تمت الإجابة" /><Legend icon={<Circle className="size-3.5" />} label="لم تتم الإجابة" /><Legend icon={<Flag className="size-3.5 text-[#d48b27]" />} label="معلم للمراجعة" /></div>
                    <Button type="button" className="mt-5 h-12 w-full bg-[#087c6b] text-white hover:bg-[#00655c]" onClick={() => setMode("review")}>مراجعة قبل التسليم</Button>
                    <button type="button" onClick={() => setConfirmExit(true)} className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-md bg-[#bf1b22] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#a4161c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bf1b22] focus-visible:ring-offset-2">مغادرة التقويم</button>
                  </>
                ) : (
                  <Link href={courseHref} className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-md border border-[#c6d7d1] bg-white px-4 text-sm font-semibold text-[#00655c] transition-colors hover:bg-[#edf5f2]">العودة للمساق</Link>
                )}
              </aside>
            </section>
          </div>
        ) : null}

        {visibleMode === "review" && exam ? (
          <section className="rounded-2xl border border-[#d8e0dd] bg-white p-5 sm:p-8">
            <h1 className="text-xl font-bold">المراجعة قبل التسليم</h1>
            <p className="mt-2 text-sm text-[#64716d]">أجبت عن {answeredCount} من {questions.length} أسئلة، والمتبقي {questions.length - answeredCount}.</p>
            <div className="mt-5 space-y-2">{questions.map((item, index) => { const answered = item.type === "choice" ? answers.choices[item.id] != null : ["image", "audio", "video", "file"].includes(item.type) ? Boolean(answers.files[item.id]) : Boolean(answers.text[item.id]?.trim()); return <button key={item.id} type="button" onClick={() => { setCurrentIndex(index); setMode("exam"); }} className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#d8e0dd] p-4 text-right hover:bg-[#f5f8f6]"><span className="min-w-0"><span className="block text-xs font-semibold text-[#087c6b]">السؤال {index + 1}{flagged.includes(item.id) ? " · للمراجعة" : ""}</span><span className="mt-1 block truncate text-sm">{item.text}</span></span><span className={answered ? "text-[#087c6b]" : "text-[#a55a37]"}>{answered ? "تمت الإجابة" : "غير مجاب"}</span></button>; })}</div>
            <div className="mt-6 flex flex-wrap justify-between gap-3"><Button type="button" variant="outline" className="h-12" onClick={() => setMode("exam")}>العودة للأسئلة</Button><Button type="button" className="h-12 bg-[#087c6b] px-6 text-white hover:bg-[#00655c]" onClick={() => { if (allowSubmission()) setConfirmSubmit(true); }}>تسليم التقويم النهائي</Button></div>
          </section>
        ) : null}

        {confirmSubmit ? <Dialog title="تأكيد التسليم" onClose={() => setConfirmSubmit(false)}><p className="text-sm leading-7 text-[#53625d]">هل تريد تسليم إجاباتك الآن؟ {questions.length - answeredCount > 0 ? `لديك ${questions.length - answeredCount} أسئلة دون إجابة.` : ""}</p><div className="mt-5 flex justify-end gap-2"><Button type="button" variant="outline" className="h-12" onClick={() => setConfirmSubmit(false)}>مراجعة الإجابات</Button><Button type="button" disabled={isSubmitting} className="h-12 gap-2 bg-[#087c6b] px-6 text-white hover:bg-[#00655c]" onClick={() => void submitAnswers()}>{isSubmitting ? <><BookLoader size="xs" tone="inverse" label="جارٍ تسليم التقويم" showLabel={false} /> جارٍ التسليم…</> : "تأكيد التسليم"}</Button></div>{loadError ? <p role="alert" className="mt-3 text-sm text-[#a42323]">لم يؤكد الخادم التسليم. إجاباتك ما زالت في الصفحة؛ حاول مرة أخرى بعد التحقق من الاتصال.</p> : null}</Dialog> : null}
        {confirmExit ? <Dialog title="مغادرة التقويم؟" onClose={() => setConfirmExit(false)}><p className="text-sm leading-7 text-[#53625d]">لن يتم حفظ الإجابات على الخادم قبل التسليم. هل تريد المغادرة؟</p><div className="mt-5 flex justify-end gap-2"><Button type="button" variant="outline" className="h-12" onClick={() => setConfirmExit(false)}>البقاء</Button><Link href={courseHref} className="inline-flex h-12 items-center rounded-md bg-[#bf1b22] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#a4161c]">مغادرة</Link></div></Dialog> : null}
      </main>
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return <div className="rounded-xl border border-[#d8e0dd] bg-[#f8faf9] p-4 text-center"><p className="text-2xl font-bold text-[#087c6b]">{value}</p><p className="mt-1 text-xs text-[#64716d]">{label}</p></div>;
}

function LockedCard({ title, finalExam, stages, courseHref }: { title: string; finalExam: CourseFinalExamSummaryApi | null; stages: CourseStage[]; courseHref: string }) {
  const remaining = stages.filter((stage) => stage.status !== "completed");
  return <section className="rounded-2xl border border-[#d8e0dd] bg-white p-6 sm:p-9"><div className="mx-auto max-w-3xl text-center"><span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#edf1ef] text-[#64716d]"><LockKeyhole className="size-7" /></span><p className="mt-4 text-sm font-semibold text-[#64716d]">التقويم النهائي الشامل</p><h1 className="mt-2 text-2xl font-bold">التقويم النهائي مقفل حالياً</h1><p className="mt-3 text-sm leading-7 text-[#64716d]">{finalExam?.locked_message || `أكمل واعتمد جميع مراحل مساق ${title} لفتح التقويم النهائي.`}</p></div><div className="mt-7 rounded-xl border border-[#d8e0dd] bg-[#f8faf9] p-4 sm:p-5"><h2 className="font-bold">المراحل المتبقية ({remaining.length})</h2>{remaining.length ? <ul className="mt-3 space-y-2">{remaining.map((stage) => <li key={stage.id} className="flex items-center justify-between gap-4 rounded-lg bg-white p-3 text-sm"><span>{stage.title}</span><span className="shrink-0 text-xs text-[#64716d]">{stage.statusLabel} · {stage.progressPercentage}%</span></li>)}</ul> : <p className="mt-3 text-sm text-[#64716d]">الخادم لم يرسل تفاصيل المراحل المطلوبة لفتح التقويم.</p>}</div><Link href={courseHref} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#087c6b] px-5 text-sm font-semibold text-white"><ArrowRight className="size-4" />العودة لخريطة المساق</Link></section>;
}

function StatusCard({ icon, tone, title, message, score, passing, correctAnswers, totalQuestions, showCertificateAction, certificateHref, certificateActionLabel, courseHref }: { icon: React.ReactNode; tone: "pending" | "passed" | "failed"; title: string; message: string; score?: number; passing?: number; correctAnswers?: number; totalQuestions?: number; showCertificateAction?: boolean; certificateHref?: string; certificateActionLabel?: string; courseHref: string }) {
  const colors = tone === "passed" ? "border-[#a9dfc9] bg-[#eff8f3] text-[#07583e]" : tone === "pending" ? "border-[#f1d1a5] bg-[#fff6e8] text-[#774700]" : "border-[#e6c5c1] bg-[#fff4f2] text-[#8f3027]";
  return <section className="mx-auto w-full max-w-4xl rounded-2xl border border-[#d8e0dd] bg-white p-6 text-center shadow-sm sm:p-10"><span className={`mx-auto flex size-16 items-center justify-center rounded-full ${colors}`}>{icon}</span><span className={`mt-5 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${colors}`}>{tone === "pending" ? "قيد المراجعة" : tone === "passed" ? "تم الاجتياز" : "نتيجة التقويم"}</span><h1 className="mt-4 text-xl font-bold sm:text-2xl">{title}</h1><p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#64716d]">{message}</p>{score != null || (correctAnswers != null && totalQuestions != null) ? <div className="mx-auto mt-6 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">{score != null ? <StatCard value={`${score}%`} label="درجتك" /> : null}{passing != null ? <StatCard value={`${passing}%`} label="درجة الاجتياز" /> : null}{correctAnswers != null && totalQuestions != null ? <StatCard value={`${correctAnswers} / ${totalQuestions}`} label="الإجابات الصحيحة" /> : null}</div> : null}<div className="mt-7 flex flex-wrap justify-center gap-3">{showCertificateAction && certificateHref ? <Link href={certificateHref} className="inline-flex min-h-11 items-center rounded-lg bg-[#087c6b] px-5 text-sm font-semibold text-white"><Award className="me-2 size-4" />{certificateActionLabel || "عرض حالة الشهادة"}</Link> : null}<Link href={courseHref} className="inline-flex min-h-11 items-center rounded-lg border border-[#c6d7d1] px-5 text-sm font-semibold text-[#00655c]">العودة للمساق</Link></div></section>;
}

function Legend({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <div className="flex items-center gap-2">{icon}<span>{label}</span></div>;
}

function Dialog({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-labelledby="final-assessment-dialog-title" className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6"><h2 id="final-assessment-dialog-title" className="text-lg font-bold">{title}</h2><div className="mt-3">{children}</div></section></div>;
}
