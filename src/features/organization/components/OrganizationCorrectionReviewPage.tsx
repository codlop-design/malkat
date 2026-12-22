"use client";

import { AlertCircle, ArrowRight, BadgeCheck, CheckCircle2, Download, FileText, LockKeyhole, Mic, ShieldCheck, Sparkles, Video } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import BookLoader from "@/src/components/BookLoader";
import { getOrganizationCorrection, getOrganizationCorrectionError, getOrganizationCorrections, submitOrganizationCorrection } from "@/src/features/organization/api/progressClient";
import type { OrganizationCorrectionGrade, OrganizationCorrectionQuestion, OrganizationStudentCorrection } from "@/src/features/organization/types/progress";
import { formatTeacherDateTime } from "@/src/features/teacher/components/correctionLabels";

type ReviewState = { status: "loading" } | { status: "success"; item: OrganizationStudentCorrection; key: string } | { status: "error"; message: string; code?: number; key: string };
type Draft = { isCorrect: boolean | null; comment: string };

function filenameFromUrl(value: string) {
  try {
    const path = new URL(value, typeof window === "undefined" ? "https://localhost" : window.location.origin).pathname;
    const name = decodeURIComponent(path.split("/").filter(Boolean).at(-1) ?? "مرفق التسليم");
    return name.replace(/[\u0000-\u001f<>:"|?*]/g, "_") || "مرفق التسليم";
  } catch {
    return "مرفق التسليم";
  }
}

function typeLabel(type: string) {
  switch (type) {
    case "choice": return "اختيار من متعدد";
    case "essay": return "سؤال مقالي";
    case "image": return "صورة";
    case "audio": return "صوت";
    case "video": return "فيديو";
    case "file": return "ملف";
    default: return type;
  }
}

function correctionReviewerName(item: OrganizationStudentCorrection, organizationName: string) {
  if (item.reviewed_by_name) return item.reviewed_by_name;
  if (item.reviewed_by_type === "organization") return organizationName;
  if (item.reviewed_by_type === "teacher") return item.teacher?.name ?? "المعلم";
  if (item.reviewed_by_type === "admin") return "الإدارة";
  return null;
}

function proxiedFileUrl(file: string) {
  return `/api/organization/correction-file?url=${encodeURIComponent(file)}`;
}

function QuestionMedia({ question, onImageOpen }: { question: OrganizationCorrectionQuestion; onImageOpen: (url: string) => void }) {
  const file = question.file;
  if (!file) return null;

  if (question.type === "image") {
    return <div className="mt-4 overflow-hidden rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={file} alt="مرفق صورة من الطالب" className="mx-auto max-h-[520px] w-full cursor-zoom-in rounded-xl object-contain" onClick={() => onImageOpen(file)} />
      <button type="button" onClick={() => onImageOpen(file)} className="mt-2 text-xs font-semibold text-[#00655c] underline">تكبير الصورة</button>
    </div>;
  }

  if (question.type === "audio") return <section className="mt-4 rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-4" aria-label="مشغل الصوت"><div className="mb-3 flex items-center gap-2 font-semibold"><Mic size={17} aria-hidden />مشغل الصوت</div><audio controls preload="metadata" className="w-full" src={proxiedFileUrl(file)}>المتصفح لا يدعم تشغيل الصوت.</audio></section>;
  if (question.type === "video") return <section className="mt-4 rounded-2xl border border-[#bdc9c6] bg-white p-4" aria-label="مشغل الفيديو"><div className="mb-3 flex items-center gap-2 font-semibold"><Video size={17} aria-hidden />مشغل الفيديو</div><video controls preload="metadata" className="max-h-[520px] w-full rounded-xl bg-[#2b302f]" src={proxiedFileUrl(file)}>المتصفح لا يدعم تشغيل الفيديو.</video></section>;

  return <FileAttachment file={file} />;
}

function FileAttachment({ file }: { file: string }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const download = async () => {
    setDownloading(true);
    setError("");
    try {
      const response = await fetch(`${proxiedFileUrl(file)}&download=1`, { credentials: "same-origin" });
      if (!response.ok) throw new Error("File download failed");
      const objectUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filenameFromUrl(file);
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch {
      setError("تعذر تحميل الملف. تحقق من صلاحية الوصول ثم حاول مرة أخرى.");
    } finally {
      setDownloading(false);
    }
  };

  return <div className="mt-4 rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3"><FileText className="size-6 shrink-0 text-[#00655c]" aria-hidden /><div className="min-w-0"><p className="break-all font-semibold text-[#181d1c]">{filenameFromUrl(file)}</p><p className="mt-1 text-xs text-[#687371]">ملف مرفق</p></div></div>
      <button type="button" disabled={downloading} onClick={() => void download()} className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-[#bdc9c6] bg-white px-4 text-sm font-semibold text-[#00655c] hover:bg-[#e8f3f1] disabled:opacity-60"><Download size={16} aria-hidden />{downloading ? "جارٍ التحميل" : "تحميل"}</button>
    </div>
    {error ? <p role="alert" className="mt-2 text-xs text-[#a23e36]">{error}</p> : null}
  </div>;
}

function QuestionViewer({ question, index, onImageOpen }: {
  question: OrganizationCorrectionQuestion;
  index: number;
  onImageOpen: (url: string) => void;
}) {
  return <article className="overflow-hidden rounded-2xl border border-[#bdc9c6] bg-white">
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e4ebe8] px-5 py-4">
      <div><p className="text-xs font-semibold text-[#00655c]">السؤال {index + 1}</p><h2 className="mt-1 text-base font-bold text-[#181d1c]">{question.question_text || question.type_label}</h2></div>
      <span className="rounded-full bg-[#f0f5f2] px-3 py-1 text-xs font-semibold text-[#3e4947]">{question.type_label || typeLabel(question.type)}</span>
    </header>
    <div className="p-5">
      {question.question_image ? <div className="mb-4 overflow-hidden rounded-xl border border-[#e4ebe8] bg-[#f0f5f2] p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={question.question_image} alt="صورة السؤال" className="max-h-72 w-full object-contain" onClick={() => onImageOpen(question.question_image!)} />
      </div> : null}

      {question.text_answer ? <section className="rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-4"><h3 className="text-xs font-semibold text-[#53625d]">إجابة الطالب النصية</h3><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-[#181d1c]" dir="auto">{question.text_answer}</p></section> : null}
      {question.file ? <QuestionMedia question={question} onImageOpen={onImageOpen} /> : null}

      {question.answers.length ? <section className="mt-4 space-y-2" aria-label="إجابات الاختيار من متعدد">
        {question.answers.map((answer, answerIndex) => <div key={answer.id ?? answerIndex} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${answer.is_selected && answer.is_correct ? "border-emerald-300 bg-emerald-50 text-emerald-900" : answer.is_selected ? "border-rose-300 bg-rose-50 text-rose-900" : answer.is_correct ? "border-emerald-200 bg-emerald-50/50 text-emerald-800" : "border-[#e4ebe8] bg-white text-[#3e4947]"}`}>
          <div className="flex min-w-0 items-center gap-3">{answer.image ? <button type="button" aria-label="تكبير صورة الإجابة" onClick={() => onImageOpen(answer.image!)} className="rounded-lg border border-[#bdc9c6] p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={answer.image} alt="صورة خيار الإجابة" className="size-12 object-contain" />
          </button> : null}<span>{answer.answer_text || "إجابة مصورة"}</span></div>
          <span className="flex items-center gap-2 text-xs font-semibold">{answer.is_selected ? "اختيار الطالب" : null}{answer.is_correct ? <span className="inline-flex items-center gap-1"><CheckCircle2 size={15} aria-hidden />الإجابة الصحيحة</span> : null}</span>
        </div>)}
      </section> : null}

      {question.admin_comment ? <div className="mt-4 rounded-xl border border-[#d9e5e3] bg-[#fafcfb] p-3 text-sm text-[#53625d]"><strong>ملاحظة المصحح: </strong>{question.admin_comment}</div> : null}

      {question.needs_review ? <p className="mt-4 rounded-xl bg-[#fff8e9] px-3 py-2 text-xs font-semibold text-[#795a10]">بانتظار قرار المراجع</p> : <div className="mt-4 flex flex-wrap items-center gap-2 text-xs"><span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold ${question.is_correct ? "bg-[#d3f7e9] text-[#006b4f]" : "bg-[#fde8e6] text-[#a23e36]"}`}><CheckCircle2 size={14} aria-hidden />{question.is_correct ? "تم تصحيحها تلقائيًا — صحيحة" : "تم تصحيحها تلقائيًا — غير صحيحة"}</span><span className="text-[#687371]">بدون تعديل</span></div>}
    </div>
  </article>;
}

function QuestionGrading({ question, index, draft, disabled, onUpdate }: { question: OrganizationCorrectionQuestion; index: number; draft: Draft; disabled: boolean; onUpdate: (patch: Partial<Draft>) => void }) {
  return <section className="rounded-xl border border-[#d9e5e3] bg-white p-4">
    <h3 className="text-sm font-semibold text-[#181d1c]">السؤال {index + 1} • {typeLabel(question.type)}</h3>
    <fieldset disabled={disabled} className="mt-3">
      <legend className="text-xs font-medium text-[#53625d]">قرار التصحيح</legend>
      <div className="mt-2 space-y-2">
        <label className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm ${draft.isCorrect === true ? "border-emerald-500 bg-emerald-50 text-emerald-900" : "border-[#d9e5e3] bg-white"}`}>
          <input type="radio" name={`decision-${question.question_id}`} checked={draft.isCorrect === true} onChange={() => onUpdate({ isCorrect: true })} className="accent-emerald-700" /> اعتماد الإجابة
        </label>
        <label className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm ${draft.isCorrect === false ? "border-rose-400 bg-rose-50 text-rose-900" : "border-[#d9e5e3] bg-white"}`}>
          <input type="radio" name={`decision-${question.question_id}`} checked={draft.isCorrect === false} onChange={() => onUpdate({ isCorrect: false })} className="accent-rose-700" /> الإجابة غير صحيحة
        </label>
      </div>
      {draft.isCorrect === false ? (
        <>
          <label className="mt-4 block text-sm font-semibold text-[#181d1c]" htmlFor={`comment-${question.question_id}`}>سبب الرفض / ملاحظة للطالب (مطلوبة عند عدم القبول)</label>
          <textarea id={`comment-${question.question_id}`} value={draft.comment} maxLength={1000} rows={3} onChange={(event) => onUpdate({ comment: event.target.value })} placeholder="اكتب سبب عدم القبول أو توضيحًا للطالب..." className="mt-2 w-full resize-y rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] px-4 py-3 text-sm leading-6 outline-none focus:border-[#00655c] focus:ring-2 focus:ring-[#00655c]/15" />
          <div className="mt-1 flex justify-between gap-2 text-xs text-[#687371]"><span>{!draft.comment.trim() ? <span className="text-[#a23e36]">اكتب سبب عدم القبول.</span> : "الحد الأقصى 1000 حرف"}</span><span>{draft.comment.length}/1000</span></div>
        </>
      ) : null}
    </fieldset>
  </section>;
}

export default function OrganizationCorrectionReviewPage({ correctionSlug, organizationName, listQuery }: { correctionSlug: string; organizationName: string; listQuery: string }) {
  const router = useRouter();
  const listHref = `/organization/corrections${listQuery ? `?${listQuery}` : ""}`;
  const [state, setState] = useState<ReviewState>({ status: "loading" });
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewedItem, setReviewedItem] = useState<OrganizationStudentCorrection | null>(null);
  const [nextSlug, setNextSlug] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const reviewKey = `${correctionSlug}|${retry}`;

  useEffect(() => {
    const controller = new AbortController();
    void getOrganizationCorrection(correctionSlug, controller.signal).then((item) => {
      if (controller.signal.aborted) return;
      setState({ status: "success", item, key: reviewKey });
      setDrafts(Object.fromEntries((item.questions ?? []).map((question) => [question.question_id, { isCorrect: question.needs_review ? null : question.is_correct, comment: question.admin_comment ?? "" }])));
      setReviewedItem(null);
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      const parsed = getOrganizationCorrectionError(error, "تعذر تحميل تفاصيل التسليم.");
      setState({ status: "error", message: parsed.message, code: parsed.status, key: reviewKey });
    });
    return () => controller.abort();
  }, [correctionSlug, retry, reviewKey]);

  const currentState: ReviewState = "key" in state && state.key === reviewKey ? state : { status: "loading" };
  const item = currentState.status === "success" ? currentState.item : null;
  const reviewerName = item ? correctionReviewerName(item, organizationName) : null;
  const questions = useMemo(() => item?.questions ?? [], [item]);
  const editableQuestions = useMemo(() => questions.filter((question) => question.needs_review), [questions]);
  const scoreText = item ? `${item.correct_answers} من ${item.total_questions}` : "";
  const returnQuery = useMemo(() => new URLSearchParams(listQuery), [listQuery]);

  const changeDraft = (questionId: number, patch: Partial<Draft>) => setDrafts((current) => ({ ...current, [questionId]: { isCorrect: current[questionId]?.isCorrect ?? null, comment: current[questionId]?.comment ?? "", ...patch } }));

  async function saveCorrection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item || !item.needs_review || !editableQuestions.length || isSubmitting) return;
    const missingDecision = editableQuestions.find((question) => drafts[question.question_id]?.isCorrect === null || drafts[question.question_id]?.isCorrect === undefined);
    if (missingDecision) {
      toast.error(`اختر قرار التصحيح للسؤال ${questions.findIndex((q) => q.question_id === missingDecision.question_id) + 1}.`);
      return;
    }
    const missingComment = editableQuestions.find((question) => drafts[question.question_id]?.isCorrect === false && !drafts[question.question_id]?.comment.trim());
    if (missingComment) {
      toast.error(`أضف سبب عدم القبول للسؤال ${questions.findIndex((q) => q.question_id === missingComment.question_id) + 1}.`);
      document.getElementById(`comment-${missingComment.question_id}`)?.focus();
      return;
    }

    const payload: OrganizationCorrectionGrade[] = questions.map((question) => {
      const draft = drafts[question.question_id];
      return {
        question_id: question.question_id,
        is_correct: question.needs_review ? Boolean(draft?.isCorrect) : question.is_correct,
        admin_comment: draft?.isCorrect === false ? draft.comment.trim() || null : null,
      };
    });

    setIsSubmitting(true);
    try {
      const latest = await getOrganizationCorrection(item.slug);
      if (!latest.needs_review) {
        setState({ status: "success", item: latest, key: reviewKey });
        setDrafts(Object.fromEntries((latest.questions ?? []).map((question) => [question.question_id, { isCorrect: question.needs_review ? null : question.is_correct, comment: question.admin_comment ?? "" }])));
        toast.error("تمت مراجعة هذا التسليم واعتماده مسبقاً من جهة أخرى.");
        return;
      }

      const response = await submitOrganizationCorrection(item.slug, payload);
      setReviewedItem(response.data);
          setState({ status: "success", item: response.data, key: reviewKey });
      toast.success(response.message);
      const filters = Object.fromEntries(returnQuery.entries());
      const status = filters.status === "passed" || filters.status === "failed" ? filters.status : "pending";
      const queue = await getOrganizationCorrections({
        page: 1,
        per_page: 100,
        teacher_slug: filters.teacher_slug,
        student_slug: filters.student_slug,
        course_slug: filters.course_slug,
        status,
      });
      const next = queue.data.find((candidate) => candidate.slug !== item.slug && candidate.needs_review);
      setNextSlug(next?.slug ?? null);
    } catch (error) {
      const parsed = getOrganizationCorrectionError(error, "تعذر حفظ التصحيح. احتفظنا بإجاباتك لتتمكن من إعادة المحاولة.");
      if (parsed.status === 409 || parsed.status === 404 || parsed.status === 403) {
        try {
          const fresh = await getOrganizationCorrection(item.slug);
          setState({ status: "success", item: fresh, key: reviewKey });
          setDrafts(Object.fromEntries((fresh.questions ?? []).map((question) => [question.question_id, { isCorrect: question.needs_review ? null : question.is_correct, comment: question.admin_comment ?? "" }])));
        } catch { /* Keep the current details and the server's conflict message visible. */ }
      }
      toast.error(parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function goToNext() {
    if (!nextSlug) return;
    const query = returnQuery.toString();
    router.push(`/organization/corrections/${encodeURIComponent(nextSlug)}${query ? `?${query}` : ""}`);
  }

  return <div className="min-w-0 pb-12">
    <nav aria-label="مسار التنقل" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-[#687371]"><Link href="/organization/dashboard" className="hover:text-[#00655c]">لوحة الجهة</Link><span aria-hidden>‹</span><Link href={listHref} className="hover:text-[#00655c]">التسليمات</Link><span aria-hidden>‹</span><span className="font-medium text-[#00655c]">مراجعة التسليم</span></nav>

    {currentState.status === "loading" ? <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-[#bdc9c6] bg-white"><BookLoader label="جارٍ تحميل تفاصيل التسليم" /></div> : currentState.status === "error" ? <section role="alert" className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-2xl border border-[#bdc9c6] bg-white p-8 text-center"><span className="flex size-14 items-center justify-center rounded-full bg-[#fde8e6] text-[#a23e36]">{currentState.code === 403 ? <LockKeyhole aria-hidden /> : <AlertCircle aria-hidden />}</span><h1 className="text-xl font-bold text-[#181d1c]">{currentState.code === 404 ? "التسليم غير موجود" : currentState.code === 403 ? "لا تملك صلاحية عرض هذا التسليم" : "تعذر تحميل التسليم"}</h1><p className="max-w-xl text-sm leading-6 text-[#687371]">{currentState.message}</p><div className="mt-2 flex flex-wrap justify-center gap-2">{currentState.code !== 403 && currentState.code !== 404 ? <button type="button" onClick={() => setRetry((value) => value + 1)} className="rounded-xl bg-[#00655c] px-5 py-2.5 text-sm font-semibold text-white">إعادة المحاولة</button> : null}<Link href={listHref} className="rounded-xl border border-[#bdc9c6] px-5 py-2.5 text-sm font-semibold text-[#00655c]">العودة للقائمة</Link></div></section> : null}

    {item ? <>
      <header className="mb-5 flex flex-col gap-4 rounded-2xl border border-[#bdc9c6] bg-white p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="min-w-0"><Link href={listHref} className="inline-flex items-center gap-2 text-sm font-semibold text-[#00655c] hover:underline"><ArrowRight size={16} aria-hidden />العودة للقائمة</Link><div className="mt-4 flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#e1f3ef] px-3 py-1 text-xs font-semibold text-[#00655c]">اختبار مرحلة</span><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.needs_review ? "bg-[#ffe8c2] text-[#522e00]" : item.passed ? "bg-[#d3f7e9] text-[#006b4f]" : "bg-[#fde8e6] text-[#a23e36]"}`}>{item.status_label}</span></div><h1 className="mt-3 break-words text-2xl font-bold text-[#181d1c]">{item.exam_title}</h1><div className="mt-3 grid gap-x-6 gap-y-2 text-sm text-[#53625d] sm:grid-cols-2 xl:grid-cols-3"><p>الطالب: <strong className="text-[#181d1c]">{item.student?.name ?? "طالب غير محدد"}</strong></p><p>المعلم: <strong className="text-[#181d1c]">{item.teacher?.name ?? organizationName}</strong></p><p>البرنامج: <strong className="text-[#181d1c]">{item.course?.title ?? "—"}</strong></p><p>المرحلة: <strong className="text-[#181d1c]">{item.stage?.title ?? "—"}</strong></p><p>تاريخ التسليم: <strong className="text-[#181d1c]">{formatTeacherDateTime(item.submitted_at) ?? "—"}</strong></p></div></div>
        <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] px-6 py-5 text-center sm:min-w-44"><p className="text-xs font-medium text-[#53625d]">النتيجة الحالية</p><p className="mt-2 text-3xl font-bold leading-none text-[#00655c]"><bdi dir="ltr">{item.score}%</bdi></p><p className="mt-2 text-sm font-semibold text-[#181d1c]">{scoreText}</p><p className="mt-2 border-t border-[#d7e1de] pt-2 text-xs text-[#687371]">درجة النجاح <bdi dir="ltr">{item.passing_percentage}%</bdi></p></div>
      </header>

      {reviewedItem ? <section className="mb-5 rounded-2xl border border-[#abd9ce] bg-white px-5 py-8 text-center sm:px-8" role="status">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#d3f7e9] text-[#19b77b]"><BadgeCheck size={36} aria-hidden /></span>
        {reviewedItem.reviewed_by_type === "organization" ? <span className="mx-auto mt-4 inline-flex rounded-full bg-[#d3f7e9] px-4 py-1 text-xs font-semibold text-[#006b4f]">تم التصحيح بواسطة الجهة</span> : null}
        <h2 className="mt-4 text-2xl font-bold text-[#181d1c]">تم حفظ التقييم</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-[#53625d]">تم تحديث نتيجة {reviewedItem.student?.name ?? "الطالب"} وفق قرار التصحيح. {reviewedItem.status_label}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {nextSlug ? <button type="button" onClick={goToNext} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#00655c] px-5 font-semibold text-white hover:bg-[#00574f]">الانتقال للتسليم التالي <ArrowRight size={16} aria-hidden /></button> : <p className="flex items-center gap-2 rounded-xl bg-[#f0f5f2] px-4 py-3 text-sm text-[#53625d]"><ShieldCheck size={17} aria-hidden />لا توجد تسليمات أخرى بانتظار التصحيح.</p>}
          <Link href={listHref} className="inline-flex min-h-11 items-center rounded-xl border border-[#bdc9c6] bg-white px-5 font-semibold text-[#181d1c] hover:bg-[#f0f5f2]">العودة للقائمة</Link>
        </div>
      </section> : null}

      <div className="grid items-start gap-5 xl:grid-cols-12">
        <section className="min-w-0 space-y-4 xl:col-span-7" aria-label="إجابات الطالب">
          {questions.length ? questions.map((question, index) => <QuestionViewer key={question.question_id} question={question} index={index} onImageOpen={setImagePreview} />) : <div className="rounded-2xl border border-[#bdc9c6] bg-white p-8 text-center text-sm text-[#687371]">لا توجد إجابات متاحة لهذا التسليم.</div>}
        </section>

        <aside className="min-w-0 xl:col-span-5">
          <form onSubmit={(event) => void saveCorrection(event)} className="space-y-4 rounded-2xl border border-[#bdc9c6] bg-white p-4 sm:p-5" aria-label="لوحة التصحيح">
            <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold text-[#00655c]">لوحة التصحيح</p><h2 className="mt-1 text-xl font-bold text-[#181d1c]">تصحيح إجابات الاختبار</h2></div><ClipboardIcon /></div>
            <div className="rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] px-4 py-3"><p className="text-sm font-semibold text-[#181d1c]">إجمالي الاختبار</p><p className="mt-2 text-lg font-bold text-[#00655c]"><bdi dir="ltr">{item.score}%</bdi></p><p className="text-sm text-[#53625d]">{scoreText}</p></div>
            {editableQuestions.length ? <div className="rounded-xl bg-[#fafcfb] p-3 text-xs leading-6 text-[#53625d]">حدّد نتيجة كل سؤال. أُجيب عن أسئلة الاختيار تلقائيًا، ويمكنك مراجعة الإجابة وتعديل نتيجتها هنا.</div> : null}
            {editableQuestions.map((question) => <QuestionGrading key={question.question_id} question={question} index={questions.findIndex((candidate) => candidate.question_id === question.question_id)} draft={drafts[question.question_id] ?? { isCorrect: null, comment: "" }} disabled={isSubmitting || Boolean(reviewedItem) || !item.needs_review} onUpdate={(patch) => changeDraft(question.question_id, patch)} />)}
            {reviewerName ? <section aria-label="بيانات المصحح" className="flex items-center gap-3 rounded-xl border border-[#abd9ce] bg-[#f0faf6] p-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d3f7e9] text-[#087454]"><BadgeCheck size={21} aria-hidden /></span><div className="min-w-0"><p className="text-xs font-medium text-[#53625d]">تم التصحيح بواسطة</p><p className="mt-0.5 break-words text-base font-bold leading-6 text-[#075c48]">{reviewerName}</p><p className="mt-1 text-xs leading-5 text-[#687371]">تم اعتماد التقييم لهذا التسليم.</p></div></section> : null}
            {item.needs_review && editableQuestions.length ? <button type="submit" disabled={isSubmitting || Boolean(reviewedItem)} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#00655c] px-5 text-sm font-semibold text-white transition hover:bg-[#00574f] disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? <><BookLoader size="xs" showLabel={false} tone="inverse" label="جارٍ حفظ التقييم" /> جارٍ الحفظ...</> : <><CheckCircle2 size={18} aria-hidden />حفظ واعتماد التقييم</>}</button> : null}
            {item.needs_review && editableQuestions.length === 0 ? <p className="text-sm text-[#a23e36]">لا توجد أسئلة تحتاج إلى مراجعة في هذا التسليم.</p> : null}
          </form>
        </aside>
      </div>
    </> : null}

    {imagePreview ? <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4" role="presentation" onClick={() => setImagePreview(null)} onKeyDown={(event) => { if (event.key === "Escape") setImagePreview(null); }}><div role="dialog" aria-modal="true" aria-label="معاينة صورة التسليم" className="relative max-h-[92vh] max-w-[min(1200px,95vw)] rounded-2xl bg-white p-3" onClick={(event) => event.stopPropagation()}><button type="button" autoFocus onClick={() => setImagePreview(null)} className="absolute -top-3 -left-3 flex size-9 items-center justify-center rounded-full bg-white text-xl shadow" aria-label="إغلاق معاينة الصورة">×</button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imagePreview} alt="معاينة مكبرة لصورة التسليم" className="max-h-[86vh] max-w-[90vw] object-contain" /></div></div> : null}
  </div>;
}

function ClipboardIcon() {
  return <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e1f3ef] text-[#00655c]"><Sparkles size={19} aria-hidden /></span>;
}
