"use client";

import Image from "next/image";
import { FileText, Image as ImageIcon, Mic, Video } from "lucide-react";
import { useState } from "react";

import { Button } from "@/src/components/ui/button";
import type {
  CourseQuizAttempt,
  CourseQuizQuestion,
} from "@/src/features/products/data/courseStages";

type Props = {
  title: string;
  questions: CourseQuizQuestion[];
  attempt: CourseQuizAttempt | null;
  selectedFiles: Record<number, File>;
  isEditable: boolean;
  isSubmitting: boolean;
  canSubmit: boolean;
  submitError: string | null;
  onFileChange: (questionId: number, file: File | null) => void;
  onSubmit: () => void;
  onBack: () => void;
};

function submissionTypeName(type: CourseQuizQuestion["type"]): string {
  switch (type) {
    case "image": return "صورة";
    case "audio": return "صوت";
    case "video": return "فيديو";
    case "file": return "ملف";
    default: return "ملف";
  }
}

function SubmissionIcon({ type }: { type: CourseQuizQuestion["type"] }) {
  const Icon = type === "image" ? ImageIcon : type === "audio" ? Mic : type === "video" ? Video : FileText;
  return <Icon aria-hidden="true" className="size-4" />;
}

function attemptPresentation(attempt: CourseQuizAttempt | null) {
  if (attempt?.status === "pending") {
    return {
      label: attempt.statusLabel || "تم التسليم وبانتظار المراجعة",
      message: attempt.feedback || "تم استلام تسليمك بنجاح، ويقوم المعلم بمراجعته حالياً.",
      classes: "border-[#f1d1a5] bg-[#fff5e5] text-[#774700]",
    };
  }

  if (attempt?.status === "accepted") {
    return {
      label: attempt.statusLabel || "مقبولة",
      message: attempt.feedback || "أحسنت! تم قبول المهمة بنجاح.",
      classes: "border-[#a9dfc9] bg-[#e8f8f1] text-[#07583e]",
    };
  }

  if (attempt?.status === "rejected") {
    return {
      label: attempt.statusLabel || "مرجعة للتعديل",
      message: attempt.feedback || "راجع الملاحظات ثم عدّل التسليم وأرسله مرة أخرى.",
      classes: "border-[#f1c4bf] bg-[#fff0ee] text-[#8f2424]",
    };
  }

  return null;
}

function SubmittedAnswer({ question }: { question: CourseQuizQuestion }) {
  const fileUrl = question.submittedFile;

  if (fileUrl && question.type === "image") {
    return (
      <a href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 text-sm font-medium text-primary">
        <Image src={fileUrl} alt="التسليم المرسل" width={85} height={63} unoptimized className="size-[63px] rounded-lg object-cover" />
        <span>عرض الصورة المرسلة</span>
      </a>
    );
  }

  if (fileUrl && question.type === "audio") {
    return <audio controls preload="metadata" src={fileUrl} className="w-full" aria-label="التسجيل الصوتي المرسل" />;
  }

  if (fileUrl && question.type === "video") {
    return <video controls preload="metadata" src={fileUrl} className="max-h-80 w-full rounded-lg bg-black" aria-label="الفيديو المرسل" />;
  }

  if (fileUrl) {
    return <a href={fileUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary underline">فتح الملف المرسل</a>;
  }

  return question.submittedText ? <p className="text-sm leading-7 text-[#3e4947]">{question.submittedText}</p> : <p className="text-sm text-[#69726f]">لا يوجد ملف مرفق في بيانات المحاولة.</p>;
}

export default function CoursePerformanceTaskView({
  title,
  questions,
  attempt,
  selectedFiles,
  isEditable,
  isSubmitting,
  canSubmit,
  submitError,
  onFileChange,
  onSubmit,
  onBack,
}: Props) {
  const presentation = attemptPresentation(attempt);
  const [uploadErrors, setUploadErrors] = useState<Record<number, string>>({});
  const submittedQuestions = attempt?.questions ?? [];

  return (
    <div className="flex flex-col gap-6" dir="rtl">
      <section className="flex flex-col gap-4 rounded-xl border border-[#bdc9c6] bg-white p-4 shadow-sm sm:p-6" aria-label="تفاصيل المهمة الأدائية">
        <div className="flex flex-wrap items-start justify-between gap-4" dir="rtl">
          {presentation ? (
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${presentation.classes}`}>
              {presentation.label}
            </span>
          ) : <span />}
          <div className="min-w-0 flex-1 text-right">
            <p className="text-xs font-semibold text-primary">مهمة أدائية تطبيقية</p>
            <h1 className="mt-2 break-words text-xl font-bold text-[#181d1c] sm:text-2xl">{title}</h1>
          </div>
        </div>

        {questions.map((question, index) => (
          <div key={question.id} className="rounded-lg bg-[#f7faf8] p-4 text-right">
            {questions.length > 1 ? <p className="mb-2 text-xs font-semibold text-primary">المهمة {index + 1}</p> : null}
            {questions.length > 1 ? <p className="text-base font-semibold leading-7 text-[#181d1c]">{question.text}</p> : null}
            {question.studentHint ? <p className="mt-2 text-sm leading-7 text-[#3e4947]">{question.studentHint}</p> : null}
          </div>
        ))}

        {presentation ? (
          <div className={`rounded-xl border px-4 py-3 text-sm leading-7 ${presentation.classes}`} role="status">
            <p>{presentation.message}</p>
            {attempt?.createdAt ? <p className="mt-1 text-xs">تاريخ التسليم: {new Date(attempt.createdAt).toLocaleString("ar-EG")}</p> : null}
          </div>
        ) : null}
      </section>

      {submittedQuestions.length > 0 ? (
        <section className="rounded-xl border border-[#bdc9c6] bg-white p-4 shadow-sm sm:p-6" aria-labelledby="submitted-performance-task-title">
          <h2 id="submitted-performance-task-title" className="text-lg font-bold text-[#181d1c] sm:text-xl">التسليم المرسل</h2>
          <div className="mt-4 flex flex-col gap-4">
            {submittedQuestions.map((question) => (
              <div key={question.id} className="flex flex-col gap-3 rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#181d1c]">
                  <SubmissionIcon type={question.type} />
                  <span>{submissionTypeName(question.type)}</span>
                </div>
                <SubmittedAnswer question={question} />
                {question.adminComment ? <p className="text-sm leading-6 text-[#3e4947]">ملاحظة المعلم: {question.adminComment}</p> : null}
              </div>
            ))}
          </div>
          {attempt?.status === "accepted" && attempt.feedback ? <p className="mt-4 rounded-xl bg-[#e8f8f1] p-4 text-sm leading-7 text-[#07583e]">ملاحظة المعلم: {attempt.feedback}</p> : null}
        </section>
      ) : null}

      {isEditable ? (
        <section className="rounded-xl border border-[#bdc9c6] bg-white p-4 shadow-sm sm:p-6" aria-labelledby="performance-task-submission-title">
          <div className="text-right">
            <h2 id="performance-task-submission-title" className="text-xl font-bold text-[#181d1c]">منطقة التسليم</h2>
            <p className="mt-2 text-sm leading-6 text-[#3e4947]">ارفعي الإجابة بالنوع المطلوب للمهمة كما حدده السؤال.</p>
          </div>

          <div className="mt-4 flex flex-wrap justify-start gap-2">
            {Array.from(new Set(questions.map((question) => question.type))).map((type) => (
              <span key={type} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
                <SubmissionIcon type={type} />
                {submissionTypeName(type)}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-4">
            {questions.map((question, index) => {
              const maxKilobytes = question.upload?.maxKilobytes ?? 51200;
              const selectedFile = selectedFiles[question.id];

              return (
                <div key={question.id} className="rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-4 text-right">
                  <label htmlFor={`performance-upload-${question.id}`} className="block text-sm font-semibold text-[#181d1c]">
                    {`إرفاق ${submissionTypeName(question.type)}`}{questions.length > 1 ? ` · ${index + 1}` : ""}
                  </label>
                  <div className="mt-3 flex flex-col gap-3 rounded-xl border border-[#bdc9c6] bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                    <label htmlFor={`performance-upload-${question.id}`} className="cursor-pointer text-sm font-semibold text-primary">
                      {selectedFile ? "تغيير الملف" : `اختيار ${submissionTypeName(question.type)}`}
                    </label>
                    <span className="min-w-0 break-all text-sm text-[#181d1c]">
                      {selectedFile?.name ?? "لم يتم اختيار ملف"}
                    </span>
                    <input
                      id={`performance-upload-${question.id}`}
                      type="file"
                      accept={question.upload?.accept}
                      required
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0] ?? null;
                        if (file && file.size > maxKilobytes * 1024) {
                          setUploadErrors((current) => ({ ...current, [question.id]: `حجم الملف يتجاوز الحد الأقصى (${Math.ceil(maxKilobytes / 1024)} ميجابايت).` }));
                          event.currentTarget.value = "";
                          onFileChange(question.id, null);
                          return;
                        }
                        setUploadErrors((current) => ({ ...current, [question.id]: "" }));
                        onFileChange(question.id, file);
                      }}
                    />
                    <Button type="button" variant="outline" className="h-10 shrink-0" onClick={() => document.getElementById(`performance-upload-${question.id}`)?.click()}>
                      استعراض الملفات
                    </Button>
                  </div>
                  {question.upload?.mimes.length ? <p className="mt-2 text-xs text-[#69726f]">الأنواع المسموحة: {question.upload.mimes.join("، ")} · الحد الأقصى {Math.ceil(maxKilobytes / 1024)} ميجابايت</p> : null}
                  {uploadErrors[question.id] ? <p role="alert" className="mt-2 text-xs text-[#b42318]">{uploadErrors[question.id]}</p> : null}
                </div>
              );
            })}
          </div>

          {submitError ? <p role="alert" className="mt-4 rounded-lg bg-[#fff0ee] p-3 text-sm text-[#8f2424]">{submitError}</p> : null}
          <div className="mt-5 flex justify-start border-t border-[#e5ece9] pt-4">
            <Button type="button" className="h-12 min-w-52 px-7" disabled={!canSubmit || isSubmitting} onClick={onSubmit}>
              {isSubmitting ? "جاري الإرسال..." : attempt?.status === "rejected" ? "تعديل وإعادة التسليم" : "إرسال المهمة"}
            </Button>
          </div>
        </section>
      ) : null}

      {!isEditable && attempt?.status === "rejected" ? (
        <div className="flex justify-start">
          <Button type="button" variant="outline" onClick={onBack}>العودة إلى المرحلة</Button>
        </div>
      ) : null}
    </div>
  );
}
