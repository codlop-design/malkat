import { Hourglass, Lightbulb, Trophy } from "lucide-react";

import { Button } from "@/src/components/ui/button";
import type { CourseQuizSubmitResult } from "@/src/features/products/data/courseStages";

type QuizResultModalProps = {
  result: CourseQuizSubmitResult;
  onBack: () => void;
  onBackToCourse: () => void;
  onReviewStages: () => void;
  onRetake: () => void;
};

function formatScore(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function reviewTypeLabel(type: string): string {
  switch (type) {
    case "essay": return "الإجابات المقالية";
    case "audio": return "التسجيلات الصوتية";
    case "video": return "الفيديوهات";
    case "image": return "الصور";
    case "file": return "الملفات المرفقة";
    default: return "الإجابات المرسلة";
  }
}

export default function QuizResultModal({
  result,
  onBack,
  onBackToCourse,
  onReviewStages,
  onRetake,
}: QuizResultModalProps) {
  const needsReview = Boolean(
    result.attempt?.needsReview || result.attempt?.status === "pending",
  );
  const score = Number.isFinite(result.score) ? result.score : 0;
  const passingScore = Number.isFinite(result.passingPercentage)
    ? result.passingPercentage
    : 0;
  const normalizedScore = Math.max(0, Math.min(100, score));

  const objectiveQuestions = result.submittedQuestions.filter(
    (question) => question.type === "choice" &&
      question.answers.some((answer) => answer.isSelected),
  );
  const objectiveCorrect = objectiveQuestions.filter((question) =>
    question.answers.some((answer) => answer.isSelected && answer.isCorrect),
  ).length;
  const manualReviewTypes = Array.from(new Set(
    result.submittedQuestions
      .filter((question) => question.needsReview)
      .map((question) => reviewTypeLabel(question.type)),
  ));
  const reviewDescription = manualReviewTypes.length
    ? `ستظهر النتيجة النهائية بعد مراجعة المعلم لـ ${manualReviewTypes.join("، ")}.`
    : "ستظهر النتيجة النهائية فور انتهاء المعلم من مراجعة إجاباتك.";
  const incorrectQuestions = result.submittedQuestions.filter((question) =>
    question.type === "choice" &&
    question.answers.some((answer) => answer.isSelected) &&
    !question.answers.some((answer) => answer.isSelected && answer.isCorrect),
  );

  return (
    <div className={needsReview
      ? "mx-auto flex min-h-[55vh] w-full max-w-5xl items-center justify-center px-4 py-10 md:px-8 md:py-14"
      : "fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/20 p-4 backdrop-blur-[1px]"}
    >
      <section
        aria-labelledby="quiz-result-title"
        aria-modal={needsReview ? undefined : true}
        className="my-auto flex w-full max-w-5xl flex-col items-center gap-6 rounded-2xl border border-[#bdc9c6] bg-white p-5 shadow-[0_1px_1px_rgba(0,0,0,0.05)] sm:p-8"
        dir="rtl"
        role={needsReview ? "status" : "dialog"}
      >
        {needsReview ? (
          <>
            <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-[#ffe8c2] text-[#522e00]">
              <Hourglass aria-hidden="true" className="size-10 animate-spin" strokeWidth={2} />
            </div>
            <span className="rounded-full bg-[#ffe8c2] px-3 py-1 text-sm font-semibold text-[#522e00]">
              قيد المراجعة من المعلم
            </span>
            <div className="flex flex-col items-center gap-3 text-center">
              <h2 id="quiz-result-title" className="text-2xl font-bold leading-tight text-[#181d1c] sm:text-[32px]">
                تم تسليم التقويم، بانتظار مراجعة المعلم
              </h2>
              <p className="max-w-3xl text-sm leading-7 text-[#3e4947]">
                {reviewDescription}
              </p>
            </div>

            <div className="grid w-full gap-4 md:grid-cols-2">
              {objectiveQuestions.length > 0 ? (
                <div className="flex flex-col justify-center rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] p-4 text-right sm:p-[17px]">
                  <p className="text-sm font-semibold text-[#181d1c]">النتيجة المبدئية (أسئلة الاختيار من متعدد)</p>
                  <p className="mt-2 text-2xl font-bold text-[#00655c]">
                    {objectiveCorrect} من {objectiveQuestions.length} إجابة صحيحة
                  </p>
                  <p className="mt-1 text-sm text-[#008075]">تنتظر الإجابات الأخرى مراجعة المعلم</p>
                </div>
              ) : null}
              <div className={`flex flex-col justify-center rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] p-4 text-right sm:p-[17px] ${objectiveQuestions.length === 0 ? "md:col-span-2" : ""}`}>
                <p className="text-sm font-semibold text-[#181d1c]">حالة اعتماد النتيجة</p>
                <p className="mt-2 text-xl font-bold text-[#00655c]">ستظهر بعد انتهاء المراجعة</p>
                <p className="mt-1 text-sm text-[#008075]">ستظهر الدرجة النهائية بعد اعتماد الإجابات</p>
              </div>
            </div>

            <div className="flex w-full justify-start border-t border-[#e5ece9] pt-4">
              <Button type="button" className="h-12 rounded-xl px-8" onClick={onBackToCourse}>
                العودة لخريطة المساق
              </Button>
            </div>
          </>
        ) : result.passed ? (
          <>
            <div className="flex size-[91px] shrink-0 items-center justify-center rounded-full bg-[#d3f7e8] text-[#181d1c]">
              <Trophy aria-hidden="true" className="size-12" strokeWidth={1.8} />
            </div>
            <span className="rounded-full bg-[#d3f7e8] px-3 py-1 text-sm font-semibold text-[#044d36]">
              تم تصحيح الاختبار بنجاح
            </span>
            <div className="flex flex-col items-center gap-3 text-center">
              <h2 id="quiz-result-title" className="text-2xl font-bold leading-tight text-[#181d1c] sm:text-[32px]">
                أحسنت! نتيجتك: {formatScore(score)}%
              </h2>
              <p className="max-w-3xl text-sm leading-7 text-[#3e4947]">
                {result.message || `أجبت إجابة صحيحة عن ${result.correctAnswers} من ${result.totalQuestions} سؤالاً.`}
              </p>
            </div>
            <Button type="button" className="h-12 rounded-xl px-8" onClick={onBack}>
              العودة لصفحة المرحلة
            </Button>
          </>
        ) : (
          <>
            <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-[#fdcf4d] text-[#684800]">
              <Lightbulb aria-hidden="true" className="size-10" strokeWidth={2.2} />
            </div>
            <div className="flex flex-col items-center gap-3 text-center">
              <h2 id="quiz-result-title" className="text-2xl font-bold leading-tight text-[#181d1c] sm:text-[32px]">
                لم تجتز التقويم هذه المرة، جرّب مرة أخرى
              </h2>
              <p className="max-w-3xl text-sm leading-7 text-[#3e4947]">
                أحسنت في المحاولة! بقليل من المراجعة ستصل للنتيجة المطلوبة بإذن الله.
              </p>
            </div>

            <div className="w-full rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] p-4 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="text-right">
                  <p className="text-xs font-semibold text-[#3e4947]">درجة الاجتياز المطلوبة</p>
                  <p className="text-2xl font-bold text-[#00655c] sm:text-[32px]">{formatScore(passingScore)}%</p>
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-[#3e4947]">نتيجتك الحالية</p>
                  <p className="text-2xl font-bold text-[#8f5400] sm:text-[32px]">{formatScore(score)}%</p>
                </div>
              </div>
              <div
                aria-label={`نتيجتك ${formatScore(normalizedScore)} بالمئة`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={normalizedScore}
                className="mt-3 h-3 overflow-hidden rounded-full bg-[#e5e9e7]"
                role="progressbar"
              >
                <span className="block h-full rounded-full bg-[#8f5400] transition-[width]" style={{ width: `${normalizedScore}%` }} />
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#3e4947] sm:text-sm">
                <span>المتبقي للاجتياز: {formatScore(Math.max(0, passingScore - score))}%</span>
                <span>الإجابات الصحيحة: {result.correctAnswers} من {result.totalQuestions} سؤالاً</span>
              </div>
            </div>

            {incorrectQuestions.length > 0 ? (
              <div className="w-full">
                <h3 className="mb-3 text-right text-base font-semibold text-[#181d1c]">
                  أسئلة يُنصح بمراجعتها قبل المحاولة القادمة:
                </h3>
                <ul className="grid w-full gap-3 sm:grid-cols-2">
                  {incorrectQuestions.slice(0, 4).map((question) => (
                    <li key={question.id} className="flex items-center justify-between gap-4 rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] p-4">
                      <span className="text-sm font-semibold text-[#181d1c]">{question.text}</span>
                      <button type="button" className="shrink-0 text-sm font-semibold text-[#00655c]" onClick={onReviewStages}>
                        مراجعة
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="flex w-full flex-wrap items-center justify-start gap-3 border-t border-[#e5ece9] pt-4">
              <button type="button" className="rounded-xl px-4 py-3 text-sm font-semibold text-[#00655c]" onClick={onBackToCourse}>
                العودة لخريطة المساق
              </button>
              <Button type="button" variant="outline" className="h-12 rounded-xl px-6" onClick={onReviewStages}>
                مراجعة المراحل
              </Button>
              <Button type="button" className="h-12 rounded-xl px-8" onClick={onRetake}>
                إعادة المحاولة
              </Button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
