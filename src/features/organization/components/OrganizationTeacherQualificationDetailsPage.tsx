"use client";

import axios from "axios";
import { ArrowRight, BookOpen, Check, ChevronDown, ChevronUp, CircleAlert, ClipboardCheck, Download, FileText, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { getOrganizationTeacherFoundationProgress } from "@/src/features/organization/api/teacherFoundationClient";
import { approveOrganizationTeacherQualification, getOrganizationTeacherQualification, getOrganizationTeacherQualificationFile, reviewOrganizationTeacherQualificationStep } from "@/src/features/organization/api/teacherQualificationsClient";
import { getOrganizationCourses, getOrganizationTeacher, getOrganizationTeacherError, toggleOrganizationTeacherStatus } from "@/src/features/organization/api/teachersClient";
import type { OrganizationTeacherFoundationProgress } from "@/src/features/organization/types/teacherFoundation";
import type { OrganizationCourse, OrganizationTeacher } from "@/src/features/organization/types/teachers";
import type { OrganizationTeacherQualification } from "@/src/features/organization/types/teacherQualifications";
import { getQualificationApprovalLabel, getQualificationStepLabel } from "../utils/teacherQualification";
import OrganizationStatCard from "./OrganizationStatCard";
import OrganizationTeacherFoundationStagesModal from "./OrganizationTeacherFoundationStagesModal";
import { ConfirmStatusModal, TeacherModal } from "./OrganizationTeachersPage";
import QualificationApprovalModal from "./QualificationApprovalModal";
import QualificationStepReviewModal from "./QualificationStepReviewModal";
import TeacherQualificationActions from "./TeacherQualificationActions";

type LoadState =
  | { key: string; status: "loading" }
  | { key: string; status: "success"; qualification: OrganizationTeacherQualification; account: OrganizationTeacher; foundation: OrganizationTeacherFoundationProgress | null }
  | { key: string; status: "error"; message: string; kind: "unauthorized" | "forbidden" | "not-found" | "error" };

function formatDate(value: string | null | undefined) {
  if (!value) return "غير متاح";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "غير متاح" : new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(date);
}

function errorState(error: unknown): Extract<LoadState, { status: "error" }> {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const response = error.response?.data as { message?: string } | undefined;
    return {
      key: "",
      status: "error",
      kind: status === 401 ? "unauthorized" : status === 403 ? "forbidden" : status === 404 ? "not-found" : "error",
      message: response?.message ?? (status === 401 ? "انتهت جلسة الدخول. سجّل الدخول مرة أخرى." : status === 403 ? "لا تملك صلاحية عرض تأهيل هذا المعلم." : status === 404 ? "لم يتم العثور على بيانات المعلم أو التأهيل." : "تعذر تحميل تفاصيل تأهيل المعلم."),
    };
  }
  return { key: "", status: "error", kind: "error", message: error instanceof Error ? error.message : "تعذر تحميل تفاصيل تأهيل المعلم." };
}

function QualificationStatusBadge({ status, label }: { status: string; label: string }) {
  const style = status === "accepted" ? "bg-[#d1f6e7] text-[#006b4d]" : status === "rejected" ? "bg-[#ffdad6] text-[#93000a]" : status === "pending" ? "bg-[#ffe8c2] text-[#8f5400]" : "bg-[#edf1ef] text-[#53605d]";
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${style}`}>{status === "accepted" ? <Check size={14} aria-hidden /> : status === "rejected" ? <RotateCcw size={14} aria-hidden /> : null}{label || "حالة غير متاحة"}</span>;
}

function stepPresentation(status: string) {
  if (status === "accepted") return { className: "bg-[#e3f8ee] text-[#147346]", icon: <Check size={15} aria-hidden /> };
  if (status === "rejected") return { className: "bg-[#fde8e6] text-[#a23e36]", icon: <CircleAlert size={15} aria-hidden /> };
  if (status === "pending") return { className: "bg-[#fff1d5] text-[#795a10]", icon: <span className="size-2 rounded-full bg-current" aria-hidden /> };
  return { className: "bg-[#edf1ef] text-[#53605d]", icon: <span className="size-2 rounded-full bg-current" aria-hidden /> };
}

export default function OrganizationTeacherQualificationDetailsPage({ teacherSlug, returnParams }: { teacherSlug: string; returnParams: { returnSearch?: string; returnFilter?: string; returnPage?: string } }) {
  const [state, setState] = useState<LoadState>({ key: "", status: "loading" });
  const [retry, setRetry] = useState(0);
  const [courses, setCourses] = useState<OrganizationCourse[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [coursesError, setCoursesError] = useState("");
  const [editTeacher, setEditTeacher] = useState<OrganizationTeacher | null>(null);
  const [confirmStatusTeacher, setConfirmStatusTeacher] = useState<OrganizationTeacher | null>(null);
  const [confirmApproval, setConfirmApproval] = useState(false);
  const [reviewStep, setReviewStep] = useState<OrganizationTeacherQualification["steps"][number] | null>(null);
  const [busy, setBusy] = useState(false);
  const [uncertainStatus, setUncertainStatus] = useState(false);
  const [uncertainApproval, setUncertainApproval] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const [loadingFileSlug, setLoadingFileSlug] = useState("");
  const [filePreview, setFilePreview] = useState<{ url: string; mimeType: string; title: string } | null>(null);
  const [qualificationOpen, setQualificationOpen] = useState(false);
  const [foundationOpen, setFoundationOpen] = useState(false);
  const [stagesModalOpen, setStagesModalOpen] = useState(false);
  const [rejectionModalOpen, setRejectionModalOpen] = useState(false);
  const requestKey = `${teacherSlug}:${retry}`;

  useEffect(() => {
    const controller = new AbortController();
    void Promise.all([
      getOrganizationTeacherQualification(teacherSlug, controller.signal),
      getOrganizationTeacher(teacherSlug),
      getOrganizationTeacherFoundationProgress(teacherSlug, controller.signal).catch(() => null),
    ]).then(([qualification, account, foundation]) => {
      if (!controller.signal.aborted) setState({ key: requestKey, status: "success", qualification: qualification.data, account, foundation });
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setState({ ...errorState(error), key: requestKey });
    });
    return () => controller.abort();
  }, [requestKey, teacherSlug]);

  useEffect(() => () => {
    if (filePreview) URL.revokeObjectURL(filePreview.url);
  }, [filePreview]);

  const listQuery = new URLSearchParams();
  if (returnParams.returnSearch) listQuery.set("search", returnParams.returnSearch);
  if (returnParams.returnFilter && returnParams.returnFilter !== "all") listQuery.set("status", returnParams.returnFilter);
  if (returnParams.returnPage && Number(returnParams.returnPage) > 1) listQuery.set("page", returnParams.returnPage);
  const listHref = `/organization/teacher-qualifications${listQuery.size ? `?${listQuery.toString()}` : ""}`;
  const current = state.key === requestKey ? state : { key: requestKey, status: "loading" as const };

  async function loadCourses() {
    setCoursesLoading(true);
    setCoursesError("");
    try {
      const result = await getOrganizationCourses();
      if (!result.success || !Array.isArray(result.data)) throw new Error(result.message || "تعذر تحميل البرامج.");
      setCourses(result.data);
    } catch (error) {
      setCoursesError(getOrganizationTeacherError(error, "تعذر تحميل برامج الجهة.").message);
    } finally {
      setCoursesLoading(false);
    }
  }

  async function openEdit() {
    setErrorBanner("");
    try {
      const [teacher] = await Promise.all([getOrganizationTeacher(teacherSlug), courses.length ? Promise.resolve(null) : loadCourses()]);
      setEditTeacher(teacher);
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر تحميل بيانات المعلم للتعديل.").message);
    }
  }

  async function saveTeacher(teacher: OrganizationTeacher) {
    setEditTeacher(null);
    setErrorBanner("");
    toast.success(`تم تحديث بيانات المعلم «${teacher.name}» بنجاح.`);
    setRetry((value) => value + 1);
  }

  async function toggleStatus() {
    if (!current || current.status !== "success") return;
    const existing = current.account;
    setBusy(true);
    setErrorBanner("");
    try {
      const result = await toggleOrganizationTeacherStatus(teacherSlug);
      setState((value) => value.status === "success" ? { ...value, account: { ...value.account, is_active: result.is_active } } : value);
      setConfirmStatusTeacher(null);
      setUncertainStatus(false);
      toast.success(result.message);
      setRetry((value) => value + 1);
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر تحديث حالة الحساب.").message);
      try {
        const latest = await getOrganizationTeacher(teacherSlug);
        setState((value) => value.status === "success" ? { ...value, account: latest } : value);
        setConfirmStatusTeacher(null);
        setUncertainStatus(false);
        setRetry((value) => value + 1);
      } catch {
        setUncertainStatus(true);
        setConfirmStatusTeacher(existing);
      }
    } finally {
      setBusy(false);
    }
  }

  async function refreshStatus() {
    setBusy(true);
    try {
      const latest = await getOrganizationTeacher(teacherSlug);
      setState((value) => value.status === "success" ? { ...value, account: latest } : value);
      setConfirmStatusTeacher(null);
      setUncertainStatus(false);
      setRetry((value) => value + 1);
      toast.success("تم التحقق من حالة الحساب الحالية.");
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر التحقق من حالة الحساب.").message);
    } finally {
      setBusy(false);
    }
  }

  async function approveQualification() {
    setBusy(true);
    setErrorBanner("");
    try {
      const response = await approveOrganizationTeacherQualification(teacherSlug);
      setConfirmApproval(false);
      setUncertainApproval(false);
      toast.success(response.message || "تم اعتماد تأهيل المعلم بنجاح.");
      setRetry((value) => value + 1);
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر اعتماد تأهيل المعلم.").message);
      try {
        const latest = await getOrganizationTeacherQualification(teacherSlug);
        if (latest.data.status === "accepted") {
          setConfirmApproval(false);
          setUncertainApproval(false);
          setRetry((value) => value + 1);
        } else if (latest.data.status === "pending") {
          setUncertainApproval(false);
          setErrorBanner("لم يتم تأكيد الاعتماد. تحقّقنا أن الحالة ما زالت قيد المراجعة؛ يمكنك المحاولة مرة أخرى.");
        } else {
          setConfirmApproval(false);
          setUncertainApproval(false);
          setRetry((value) => value + 1);
        }
      } catch {
        setUncertainApproval(true);
        setErrorBanner("تعذر التحقق من حالة التأهيل بعد فشل الطلب. استخدم زر التحقق قبل أي محاولة جديدة.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function refreshApprovalStatus() {
    setBusy(true);
    try {
      const latest = await getOrganizationTeacherQualification(teacherSlug);
      if (latest.data.status === "accepted") {
        setConfirmApproval(false);
        setUncertainApproval(false);
        setErrorBanner("");
        setRetry((value) => value + 1);
        toast.success("التأهيل معتمد بالفعل.");
      } else if (latest.data.status === "pending") {
        setUncertainApproval(false);
        setErrorBanner("تم التحقق: التأهيل لم يُعتمد بعد. يمكنك الآن إعادة المحاولة.");
      } else {
        setConfirmApproval(false);
        setErrorBanner("تغيرت حالة التأهيل، وتم تحديث التفاصيل.");
        setRetry((value) => value + 1);
      }
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر التحقق من حالة التأهيل.").message);
    } finally {
      setBusy(false);
    }
  }

  async function submitStepReview(status: "accepted" | "rejected", rejectionReason: string | null) {
    if (!reviewStep || current.status !== "success") return;
    setBusy(true);
    setErrorBanner("");
    try {
      const response = await reviewOrganizationTeacherQualificationStep(teacherSlug, reviewStep.slug, status, rejectionReason);
      const latest = await getOrganizationTeacherQualification(teacherSlug);
      setState({ key: requestKey, status: "success", qualification: latest.data, account: current.account, foundation: current.foundation });
      setReviewStep(null);
      toast.success(response.message || "تم تحديث حالة خطوة التأهيل.");
    } catch (error) {
      // The review request may have succeeded even if its response or the follow-up
      // refresh failed. Re-read the server state before offering a retry.
      try {
        const latest = await getOrganizationTeacherQualification(teacherSlug);
        setState({ key: requestKey, status: "success", qualification: latest.data, account: current.account, foundation: current.foundation });
        const reviewedStep = latest.data.steps.find((step) => step.slug === reviewStep.slug);
        if (reviewedStep?.status === status && (status !== "rejected" || reviewedStep.rejection_reason === rejectionReason)) {
          setReviewStep(null);
          toast.success("تم حفظ مراجعة الخطوة والتحقق منها.");
          return;
        }
      } catch {
        // Preserve the modal and let the user retry after the page becomes reachable.
      }
      toast.error(getOrganizationTeacherError(error, "تعذر تحديث حالة الخطوة. تحقق من الحالة الحالية ثم حاول مرة أخرى.").message);
    } finally {
      setBusy(false);
    }
  }

  async function openQualificationFile(stepSlug: string, title: string) {
    setLoadingFileSlug(stepSlug);
    try {
      const file = await getOrganizationTeacherQualificationFile(teacherSlug, stepSlug);
      if (file.type === "application/json") {
        const payload = await file.text();
        let message = "تعذر تحميل وثيقة التأهيل.";
        try {
          const parsed = JSON.parse(payload) as { message?: string };
          message = parsed.message || message;
        } catch {
          // Keep the fallback message for non-JSON error bodies.
        }
        throw new Error(message);
      }
      setFilePreview({ url: URL.createObjectURL(file), mimeType: file.type, title });
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر تحميل وثيقة التأهيل.").message);
    } finally {
      setLoadingFileSlug("");
    }
  }

  if (current.status === "loading") return <div className="min-w-0" aria-busy="true"><div className="h-36 animate-pulse rounded-xl border border-[#d7e1de] bg-white" /><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="h-24 animate-pulse rounded-xl border border-[#d7e1de] bg-white" />)}</div><div className="mt-5 h-72 animate-pulse rounded-xl border border-[#d7e1de] bg-white" /></div>;
  if (current.status === "error") return <div className="min-w-0"><nav className="flex flex-wrap items-center gap-2 text-sm text-[#687371]"><Link href="/organization/dashboard">لوحة الجهة</Link><span aria-hidden>/</span><Link href={listHref}>متابعة تأهيل المعلمين</Link></nav><section className="mt-5 rounded-xl border border-[#d7e1de] bg-white p-8 text-center" role="alert"><CircleAlert className="mx-auto size-9 text-[#a23e36]" aria-hidden /><h1 className="mt-3 text-xl font-bold">{current.kind === "forbidden" ? "لا تملك صلاحية عرض التأهيل" : current.kind === "not-found" ? "لم يتم العثور على التأهيل" : "تعذر تحميل تفاصيل التأهيل"}</h1><p className="mt-2 text-sm text-[#687371]">{current.message}</p>{current.kind === "error" || current.kind === "unauthorized" ? <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-5 rounded-lg bg-[#00655c] px-5 py-2.5 text-sm font-semibold text-white">إعادة المحاولة</button> : null}</section></div>;

  const { qualification, account, foundation } = current;
  const approvalLabel = getQualificationApprovalLabel(qualification);
  const progressAvailable = Number.isFinite(qualification.progress_percentage) && qualification.progress_percentage >= 0 && qualification.progress_percentage <= 100;
  const detailHref = `/organization/teacher-qualifications/${encodeURIComponent(teacherSlug)}`;
  const generalRejectionReason = qualification.rejection_reason?.trim() || "";
  const stepRejectionReasons = qualification.steps
    .filter((step) => step.status === "rejected" && Boolean(step.rejection_reason?.trim()))
    .map((step) => ({
      slug: step.slug,
      title: step.title,
      reason: step.rejection_reason!.trim(),
    }));
  const hasRejectionReasons = Boolean(generalRejectionReason) || stepRejectionReasons.length > 0;

  return (
    <div className="min-w-0">
      <nav aria-label="مسار التصفح" className="flex flex-wrap items-center gap-2 text-sm text-[#687371]"><Link href="/organization/dashboard" className="hover:text-[#006b62]">لوحة الجهة</Link><span aria-hidden>/</span><Link href={listHref} className="hover:text-[#006b62]">متابعة تأهيل المعلمين</Link><span aria-hidden>/</span><span className="font-medium text-[#006b62]">{qualification.name}</span></nav>
      <div className="mt-5 flex flex-col gap-4 rounded-xl border border-[#d7e1de] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-4"><span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#d9f5f1] text-lg font-bold text-[#00655c]">{qualification.name.slice(0, 1)}</span><div className="min-w-0"><p className="text-xs text-[#687371]">تفاصيل تأهيل المعلم</p><h1 className="mt-1 break-words text-xl font-bold text-[#181d1c] sm:text-2xl">{qualification.name}</h1><div className="mt-2 flex flex-wrap gap-2"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${account.is_active ? "bg-[#e3f8ee] text-[#147346]" : "bg-[#edf1ef] text-[#53605d]"}`}>{account.is_active ? "الحساب نشط" : "الحساب موقوف"}</span><QualificationStatusBadge status={qualification.status} label={qualification.status_label} /></div></div></div>
        <TeacherQualificationActions qualification={qualification} account={account} detailsHref={detailHref} showDetails={false} layout="buttons" busy={busy} onEdit={() => void openEdit()} onApprove={() => setConfirmApproval(true)} onToggleStatus={() => { setUncertainStatus(false); setConfirmStatusTeacher(account); }} />
      </div>

      {errorBanner ? <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{errorBanner}</div> : null}

      <section aria-label="ملخص التأهيل" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <OrganizationStatCard compact title="نسبة التأهيل" icon={Check}>{progressAvailable ? <><p className="text-2xl font-semibold text-[#007c70]">{qualification.progress_percentage}%</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e5e9e7]" role="progressbar" aria-label="نسبة تأهيل المعلم" aria-valuemin={0} aria-valuemax={100} aria-valuenow={qualification.progress_percentage}><div className="h-full rounded-full bg-[#00655c]" style={{ width: `${qualification.progress_percentage}%` }} /></div><p className="mt-2 text-xs text-[#687371]">{qualification.completed_steps} من {qualification.total_steps} عنصر مكتمل</p></> : <p className="text-sm text-[#687371]">غير متاح</p>}</OrganizationStatCard>
        <OrganizationStatCard compact title="حالة التأهيل" icon={RotateCcw}><QualificationStatusBadge status={qualification.status} label={qualification.status_label} /></OrganizationStatCard>
        <OrganizationStatCard compact title="اعتماد الإدارة" icon={Check}><p className={`font-semibold ${qualification.status === "accepted" ? "text-[#008075]" : qualification.status === "rejected" ? "text-[#ba1a1a]" : "text-[#8f5400]"}`}>{approvalLabel}</p><p className="mt-2 text-xs text-[#687371]">لا يتغير اعتماد التأهيل بتغيير حالة الحساب.</p></OrganizationStatCard>
      </section>

      <section className="mt-5 rounded-xl border border-[#d7e1de] bg-white p-5 sm:p-6">
        <header className="flex flex-col justify-between gap-2 border-b border-[#e5ebe9] pb-4 sm:flex-row sm:items-end"><div><h2 className="text-lg font-bold text-[#181d1c]">بيانات المعلم</h2><p className="mt-1 text-sm text-[#687371]">بيانات الحساب والبرنامج المسند من سجل الجهة.</p></div><p className="text-xs text-[#687371]">تاريخ الإضافة: {formatDate(account.created_at)}</p></header>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"><div><dt className="text-xs text-[#687371]">البريد الإلكتروني</dt><dd dir="ltr" className="mt-1 text-right text-sm font-medium">{qualification.email || "غير متاح"}</dd></div><div><dt className="text-xs text-[#687371]">رقم الجوال</dt><dd dir="ltr" className="mt-1 text-right text-sm font-medium">{qualification.full_phone || "غير متاح"}</dd></div><div><dt className="text-xs text-[#687371]">البرامج المسندة</dt><dd className="mt-1 text-sm font-medium">{account.courses.length ? account.courses.map((course) => course.title).join("، ") : "لا توجد برامج مسندة"}</dd></div></dl>
      </section>

      <section className="mt-5 overflow-hidden rounded-xl border border-[#d7e1de] bg-white">
        <div className="flex flex-col justify-between gap-2 border-b border-[#e5ebe9] p-5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => setQualificationOpen((prev) => !prev)}
            aria-expanded={qualificationOpen}
            className="flex flex-1 items-center justify-between gap-2 text-right"
          >
            <div>
              <h2 className="text-lg font-bold text-[#181d1c]">الخطوة الأولى: مسار التأهيل</h2>
              <p className="mt-1 text-sm text-[#687371]">متطلبات ووثائق التأهيل المقدمة من المعلم وحالة مراجعتها.</p>
            </div>
          </button>
          <div className="flex items-center gap-3 self-end sm:self-center">
            <span className="text-sm text-[#687371]">{qualification.completed_steps} / {qualification.total_steps} مكتمل</span>
            {hasRejectionReasons ? (
              <button
                type="button"
                onClick={() => setRejectionModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <CircleAlert size={14} aria-hidden />
                <span>عرض سبب الرفض</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setQualificationOpen((prev) => !prev)}
              aria-label={qualificationOpen ? "طي مسار التأهيل" : "فتح مسار التأهيل"}
              className="flex size-8 items-center justify-center rounded-lg text-[#53605d] transition hover:bg-[#f0f5f2]"
            >
              {qualificationOpen ? <ChevronUp size={18} aria-hidden /> : <ChevronDown size={18} aria-hidden />}
            </button>
          </div>
        </div>
        {qualificationOpen ? (
          qualification.steps.length ? <ol className="divide-y divide-[#e5ebe9]">{qualification.steps.map((step, index) => {
            const effectiveStatus = step.status === "pending" && qualification.status !== "pending" ? qualification.status : step.status;
            const effectiveLabel = step.status === "pending" && qualification.status === "rejected" ? "مرفوض" : step.status === "pending" && qualification.status === "accepted" ? "معتمد" : (step.status_label || (step.is_completed ? "الحالة غير متاحة" : "غير مكتمل"));
            const presentation = stepPresentation(effectiveStatus);
            const isSubmitted = step.is_completed || Boolean(step.submitted_at);
            return <li key={step.slug} className="flex gap-4 p-5"><div className="flex shrink-0 flex-col items-center"><span className={`flex size-8 items-center justify-center rounded-full ${presentation.className}`}>{presentation.icon}</span>{index < qualification.steps.length - 1 ? <span className="mt-2 min-h-5 w-px flex-1 bg-[#dfe8e4]" /> : null}</div><article className="min-w-0 flex-1"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start"><div className="min-w-0"><h3 className="break-words font-semibold text-[#181d1c]">{step.title}</h3></div><span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${presentation.className}`}>{effectiveLabel}</span></div>{step.value ? <p className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-[#f7faf8] p-3 text-sm leading-6 text-[#3e4947]">{step.value}</p> : null}{step.rejection_reason ? <p className="mt-3 rounded-lg border border-[#f0d6d1] bg-[#fff7f5] p-3 text-sm leading-6 text-[#8b3830]">ملاحظة المراجعة: {step.rejection_reason}</p> : null}<div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#687371]">{step.submitted_at ? <span>تاريخ التسليم: {formatDate(step.submitted_at)}</span> : null}{step.file_url ? <button type="button" disabled={loadingFileSlug === step.slug} onClick={() => void openQualificationFile(step.slug, step.title)} className="inline-flex items-center gap-1 rounded-lg border border-[#d7e1de] px-3 py-2 font-medium text-[#006b62] hover:bg-[#f3f8f6] disabled:cursor-wait disabled:opacity-60">{loadingFileSlug === step.slug ? <RotateCcw size={14} className="animate-spin" aria-hidden /> : <FileText size={14} aria-hidden />}{loadingFileSlug === step.slug ? "جارٍ تحميل الوثيقة" : "عرض الوثيقة"}</button> : null}{isSubmitted && qualification.status === "pending" ? <button type="button" onClick={() => setReviewStep(step)} className="inline-flex items-center gap-1 rounded-lg bg-[#006b62] px-3 py-2 font-semibold text-white hover:bg-[#00574f]">{step.status === "accepted" || step.status === "rejected" ? "تعديل مراجعة الخطوة" : "مراجعة الخطوة"}</button> : !isSubmitted ? <span className="rounded-lg bg-[#f0f5f2] px-3 py-2 text-[#687371]">بانتظار تسليم المعلم</span> : null}</div></article></li>;
          })}</ol> : <div className="p-8 text-center text-sm text-[#687371]">لا توجد عناصر تأهيل في الاستجابة الحالية.</div>
        ) : null}
      </section>

      <section className="mt-5 overflow-hidden rounded-xl border border-[#d7e1de] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#e5ebe9] p-5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => setFoundationOpen((prev) => !prev)}
            aria-expanded={foundationOpen}
            className="flex flex-1 items-center gap-2.5 text-right"
          >
            <BookOpen size={20} className="shrink-0 text-[#00655c]" aria-hidden />
            <div className="flex-1">
              <h2 className="text-lg font-bold text-[#181d1c]">الخطوة الثانية: مسار التأسيس للمعلم</h2>
              <p className="mt-0.5 text-sm text-[#687371]">تقدم المعلم في البرامج التأسيسية والاختبارات المرتبطة بها.</p>
            </div>
          </button>
          <div className="flex items-center gap-3 self-end sm:self-center">
            {qualification.status === "accepted" ? (
              <button
                type="button"
                onClick={() => setStagesModalOpen(true)}
                className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] px-3.5 py-2 text-xs font-semibold text-[#00655c] hover:bg-[#e4efec]"
              >
                <BookOpen size={15} aria-hidden />
                <span>عرض المراحل</span>
              </button>
            ) : null}
            <Link
              href={`/organization/teacher-foundation/corrections?teacher_slug=${encodeURIComponent(teacherSlug)}`}
              className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg bg-[#00655c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00574f]"
            >
              <ClipboardCheck size={15} aria-hidden />
              <span>تصحيح تسليمات التأسيس</span>
            </Link>
            <button
              type="button"
              onClick={() => setFoundationOpen((prev) => !prev)}
              aria-label={foundationOpen ? "طي مسار التأسيس" : "فتح مسار التأسيس"}
              className="flex size-8 items-center justify-center rounded-lg text-[#53605d] transition hover:bg-[#f0f5f2]"
            >
              {foundationOpen ? <ChevronUp size={18} aria-hidden /> : <ChevronDown size={18} aria-hidden />}
            </button>
          </div>
        </div>

        {foundationOpen ? (
          foundation ? (
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5ebe9] bg-[#f7faf8] p-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#181d1c]">الحالة العامة: {foundation.status_label}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${foundation.is_fully_activated ? "bg-[#d1f6e7] text-[#006b4d]" : "bg-[#ffe8c2] text-[#8f5400]"}`}>
                    {foundation.is_fully_activated ? "مفعّل بالكامل" : "قيد الاستكمال"}
                  </span>
                </div>
                <p className="text-xs text-[#687371]">
                  البرامج المكتملة: {foundation.completed_courses_count} من {foundation.total_courses_count}
                  {foundation.pending_review_count ? ` · بانتظار التصحيح: ${foundation.pending_review_count}` : ""}
                </p>
              </div>
              <div className="min-w-[180px]">
                <div className="flex items-center justify-between text-xs font-bold text-[#00655c]">
                  <span>نسبة الإنجاز</span>
                  <span>{foundation.progress_percentage}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#dce7e3]">
                  <div className="h-full rounded-full bg-[#00655c]" style={{ width: `${Math.min(100, Math.max(0, foundation.progress_percentage))}%` }} />
                </div>
              </div>
            </div>

            {foundation.courses.length ? (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {foundation.courses.map((course) => {
                  const pct = course.progress_percentage ?? 0;
                  return (
                    <div key={course.slug} className="rounded-xl border border-[#dfe8e4] bg-white p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#181d1c]">{course.title}</h3>
                        {course.status_label ? (
                          <span className="shrink-0 rounded-full bg-[#edf4f1] px-2.5 py-0.5 text-[11px] font-semibold text-[#00655c]">
                            {course.status_label}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-[#53605d]">
                          <span>التقدم</span>
                          <span className="font-bold text-[#00655c]">{pct}%</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#e8efec]">
                          <div className="h-full rounded-full bg-[#00655c]" style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-[#687371]">لا توجد برامج تأسيس مسندة لهذا المعلم حالياً.</p>
            )}
          </div>
        ) : (
          <div className="p-6 text-sm text-[#687371]">
            مسار التأسيس غير متاح بعد أو لم يبدأ المعلم في الخطوة الثانية.
          </div>
        )
        ) : null}
      </section>

      <div className="mt-3"><Link href={listHref} className="inline-flex items-center gap-2 rounded-lg border border-[#d7e1de] bg-white px-4 py-2.5 text-sm font-medium text-[#006b62] hover:bg-[#f3f8f6]"><ArrowRight size={16} aria-hidden />العودة إلى متابعة تأهيل المعلمين</Link></div>

      {filePreview ? <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setFilePreview(null); }}><section role="dialog" aria-modal="true" aria-label={`عرض وثيقة ${filePreview.title}`} className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#d7e1de] bg-white shadow-2xl"><header className="flex items-center justify-between gap-4 border-b border-[#e5ebe9] px-5 py-3"><h2 className="min-w-0 truncate font-semibold text-[#181d1c]">{filePreview.title}</h2><div className="flex shrink-0 items-center gap-2"><a href={filePreview.url} download className="inline-flex items-center gap-1 rounded-lg border border-[#d7e1de] px-3 py-2 text-sm font-medium text-[#006b62] hover:bg-[#f3f8f6]"><Download size={15} aria-hidden />تحميل</a><button type="button" onClick={() => setFilePreview(null)} aria-label="إغلاق عرض الوثيقة" className="rounded-lg p-2 text-[#53605d] hover:bg-[#f0f5f2]"><X size={18} aria-hidden /></button></div></header><div className="flex min-h-[50vh] flex-1 items-center justify-center overflow-auto bg-[#f7faf8] p-4">{filePreview.mimeType.startsWith("image/") ? <img src={filePreview.url} alt={filePreview.title} className="max-h-[75vh] max-w-full object-contain" /> : filePreview.mimeType.startsWith("video/") ? <video src={filePreview.url} controls className="max-h-[75vh] max-w-full" /> : filePreview.mimeType.startsWith("audio/") ? <audio src={filePreview.url} controls className="w-full max-w-xl" /> : filePreview.mimeType === "application/pdf" ? <iframe src={filePreview.url} title={filePreview.title} className="h-[75vh] w-full rounded-lg bg-white" /> : <p className="text-sm text-[#53605d]">نوع الملف لا يدعم العرض المباشر. استخدم زر التحميل لفتحه.</p>}</div></section></div> : null}

      {editTeacher ? <TeacherModal key={editTeacher.slug} teacher={editTeacher} courses={courses} coursesLoading={coursesLoading} coursesError={coursesError} onRetryCourses={() => void loadCourses()} onClose={() => setEditTeacher(null)} onSaved={(teacher) => saveTeacher(teacher)} /> : null}
      {confirmStatusTeacher ? <ConfirmStatusModal teacher={confirmStatusTeacher} isActive={confirmStatusTeacher.is_active} busy={busy} uncertain={uncertainStatus} onClose={() => setConfirmStatusTeacher(null)} onConfirm={() => void toggleStatus()} onRefresh={() => void refreshStatus()} /> : null}
      {confirmApproval ? <QualificationApprovalModal teacherName={qualification.name} busy={busy} uncertain={uncertainApproval} onRefresh={() => void refreshApprovalStatus()} onClose={() => { setConfirmApproval(false); setUncertainApproval(false); }} onConfirm={() => void approveQualification()} /> : null}
      {reviewStep ? <QualificationStepReviewModal stepTitle={reviewStep.title} currentStatus={reviewStep.status_label || "الحالة غير متاحة"} busy={busy} onClose={() => setReviewStep(null)} onConfirm={(status, reason) => void submitStepReview(status, reason)} /> : null}
      {stagesModalOpen ? <OrganizationTeacherFoundationStagesModal teacherSlug={teacherSlug} teacherName={qualification.name} onClose={() => setStagesModalOpen(false)} /> : null}
      {rejectionModalOpen ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setRejectionModalOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="qualification-rejection-reasons-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#d7e1de] bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-[#e5ebe9] px-5 py-4">
              <h2 id="qualification-rejection-reasons-title" className="text-base font-bold text-[#181d1c]">
                أسباب رفض متطلبات التأهيل
              </h2>
              <button
                type="button"
                onClick={() => setRejectionModalOpen(false)}
                aria-label="إغلاق"
                className="rounded-full p-1.5 text-[#53605d] hover:bg-[#f0f5f2]"
              >
                <X size={18} aria-hidden />
              </button>
            </header>
            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-5">
              {generalRejectionReason && stepRejectionReasons.length === 0 ? (
                <div className="rounded-xl border border-[#f0d6d1] bg-[#fff7f5] p-4">
                  <p className="text-xs font-bold text-[#8b3830]">سبب الرفض العام</p>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-[#6f403a]">
                    {generalRejectionReason}
                  </p>
                </div>
              ) : null}

              {stepRejectionReasons.length > 0 ? (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#3e4947]">أسباب رفض العناصر الفردية</p>
                  {stepRejectionReasons.map((item) => (
                    <div
                      key={item.slug}
                      className="rounded-xl border border-[#f0d6d1] bg-[#fff7f5] p-3.5"
                    >
                      <p className="text-xs font-bold text-[#8b3830]">{item.title}</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#6f403a]">
                        {item.reason}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
            <footer className="flex justify-end border-t border-[#e5ebe9] bg-[#fbfdfc] px-5 py-3">
              <button
                type="button"
                onClick={() => setRejectionModalOpen(false)}
                className="rounded-xl border border-[#d4dfdc] bg-white px-4 py-2 text-sm font-semibold text-[#181d1c] hover:bg-[#f4f8f7]"
              >
                إغلاق
              </button>
            </footer>
          </section>
        </div>
      ) : null}
    </div>
  );
}
