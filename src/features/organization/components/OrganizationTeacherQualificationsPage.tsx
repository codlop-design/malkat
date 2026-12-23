"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  RotateCcw,
  Search,
  ShieldCheck,
  Timer,
  UsersRound,
  X,
} from "lucide-react";

import BookLoader from "@/src/components/BookLoader";
import { getOrganizationTeacherFoundationProgress } from "@/src/features/organization/api/teacherFoundationClient";
import { getOrganizationCourses, getOrganizationTeacher, getOrganizationTeachers, getOrganizationTeacherError, toggleOrganizationTeacherStatus } from "@/src/features/organization/api/teachersClient";
import {
  approveOrganizationTeacherQualification,
  getOrganizationTeacherQualification,
  getOrganizationTeacherQualifications,
  getTeacherQualificationsError,
  reviewOrganizationTeacherQualification,
} from "@/src/features/organization/api/teacherQualificationsClient";
import type { OrganizationTeacherFoundationProgress } from "@/src/features/organization/types/teacherFoundation";
import type {
  OrganizationTeacherQualification,
  TeacherQualificationStatus,
  TeacherQualificationStatusValue,
  TeacherQualificationStep,
} from "@/src/features/organization/types/teacherQualifications";
import type { OrganizationCourse, OrganizationTeacher } from "@/src/features/organization/types/teachers";
import { ConfirmStatusModal, TeacherModal } from "./OrganizationTeachersPage";
import OrganizationTeacherFoundationStagesModal from "./OrganizationTeacherFoundationStagesModal";
import TeacherQualificationActions from "./TeacherQualificationActions";
import QualificationApprovalModal from "./QualificationApprovalModal";
import { getQualificationApprovalLabel } from "../utils/teacherQualification";

type QualificationFilter = "all" | TeacherQualificationStatus;

type QualificationRow = {
  teacher: OrganizationTeacherQualification;
  account: OrganizationTeacher | null;
  programs: string[] | null;
};

type PageState =
  | { status: "loading" }
  | { status: "success"; key: string; rows: QualificationRow[]; total: number; page: number; lastPage: number; localPagination: boolean; organizationTeachersCount: number }
  | { status: "error"; key: string; kind: "unauthorized" | "forbidden" | "error"; message: string };

const PAGE_SIZE = 15;
const filters: { key: QualificationFilter; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "pending", label: "قيد المراجعة" },
  { key: "accepted", label: "معتمد" },
  { key: "rejected", label: "مرفوض" },
];

function getStepStatus(step: TeacherQualificationStep): string {
  return step.status;
}

function getCurrentQualificationPoint(
  teacher: OrganizationTeacherQualification,
  foundation?: OrganizationTeacherFoundationProgress,
): string {
  const rejectedStep = [...teacher.steps].reverse().find((step) => getStepStatus(step) === "rejected");
  if (rejectedStep) return `إعادة تسليم ${rejectedStep.title}`;

  const submittedPendingStep = teacher.steps.find(
    (step) => step.is_completed && getStepStatus(step) === "pending" && step.submitted_at !== null,
  );
  if (submittedPendingStep) return submittedPendingStep.title;

  const nextStep = teacher.steps.find((step) => !step.is_completed);
  if (nextStep) return nextStep.title;

  if (teacher.status === "accepted") {
    if (foundation?.is_fully_activated) {
      return "تم اجتياز التأهيل ومسار التأسيس";
    }
    if (foundation && (foundation.pending_review_count ?? 0) > 0) {
      return "مسار التأسيس: بانتظار التصحيح";
    }
    if (foundation) {
      return `استكمال مسار التأسيس (${foundation.progress_percentage}%)`;
    }
    return "تم اعتماد المتطلبات · مسار التأسيس";
  }
  return "لا تتوفر نقطة وصول حالية";
}

function getStatusPresentation(teacher: OrganizationTeacherQualification) {
  switch (teacher.status) {
    case "pending":
      return { label: teacher.status_label || "قيد المراجعة", className: "bg-[#ffe8c2] text-[#8f5400]", Icon: Timer };
    case "accepted":
      return { label: teacher.status_label || "معتمد", className: "bg-[#d1f6e7] text-[#006b4d]", Icon: ShieldCheck };
    case "rejected":
      return { label: teacher.status_label || "مرفوض", className: "bg-[#ffdad6] text-[#93000a]", Icon: RotateCcw };
    default:
      return { label: "حالة غير متاحة", className: "bg-[#edf1ef] text-[#53605d]", Icon: AlertCircle };
  }
}

function isKnownQualificationStatus(status: string): status is TeacherQualificationStatus {
  return status === "pending" || status === "accepted" || status === "rejected";
}

function mergeRows(
  qualifications: OrganizationTeacherQualification[],
  teachers: OrganizationTeacher[],
): QualificationRow[] {
  const teachersBySlug = new Map(teachers.map((teacher) => [teacher.slug, teacher]));
  return qualifications.map((qualification) => {
    const organizationTeacher = teachersBySlug.get(qualification.slug);
    return {
      teacher: {
        ...qualification,
        status: isKnownQualificationStatus(qualification.status)
          ? qualification.status
          : ("unknown" satisfies TeacherQualificationStatusValue),
      },
      account: organizationTeacher ?? null,
      programs: organizationTeacher
        ? organizationTeacher.courses.map((course) => course.title)
        : null,
    };
  });
}

function PageHeading({ count }: { count: number | null }) {
  return (
    <header className="flex flex-wrap items-center gap-3">
      <h1 className="text-2xl font-bold leading-tight text-[#181d1c] sm:text-[28px]">متابعة تأهيل المعلمين</h1>
      {count !== null ? (
        <span className="rounded-full bg-[#d8eeee] px-3 py-1 text-xs font-semibold text-[#00655c]">
          {new Intl.NumberFormat("ar-EG").format(count)} {count === 1 ? "معلم" : "معلمين"}
        </span>
      ) : null}
    </header>
  );
}

function NoResults({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center px-5 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-[#e0eeee] text-[#00655c]"><Search size={21} aria-hidden /></span>
      <h2 className="mt-4 font-semibold text-[#181d1c]">لا توجد نتائج مطابقة</h2>
      <p className="mt-2 text-sm text-[#53605d]">جرّب تغيير البحث أو حالة التأهيل.</p>
      <button type="button" onClick={onReset} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] px-4 py-2 text-sm font-semibold text-[#00655c] transition hover:bg-[#e5efec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00655c]">
        <RotateCcw size={15} aria-hidden /> مسح البحث والفلاتر
      </button>
    </div>
  );
}

function QualificationEmptyState({ organizationName, hasTeachers }: { organizationName: string; hasTeachers: boolean }) {
  return (
    <section className="mx-auto mt-8 flex w-full max-w-[525px] flex-col items-center rounded-xl border border-[#bdc9c6] bg-white px-6 py-6 text-center sm:px-10">
      <span className="flex size-14 items-center justify-center rounded-full bg-[#d8eeee]">
        <Image src="/task-done-02.svg" alt="" width={34} height={36} aria-hidden />
      </span>
      <h2 className="mt-4 text-lg font-bold text-[#181d1c]">لا يوجد معلمون في مسار التأهيل بعد</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#53605d]">
        {hasTeachers
          ? `لم تصل بيانات تأهيل معلمي ${organizationName} بعد. ستظهر هنا حالة كل معلم عند توفرها.`
          : `عند إضافة معلمين لـ ${organizationName} ستظهر هنا حالة تقدم كل معلم في مسار التأهيل واعتماد الإدارة.`}
      </p>
      {!hasTeachers ? (
        <Link href="/organization/teachers?action=add" className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#00655c] px-5 text-sm font-semibold text-white transition hover:bg-[#00574f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00655c]">
          <UsersRound size={16} aria-hidden /> إضافة معلم
        </Link>
      ) : null}
    </section>
  );
}

function QualificationBadge({ teacher }: { teacher: OrganizationTeacherQualification }) {
  const presentation = getStatusPresentation(teacher);
  const Icon = presentation.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${presentation.className}`}>
      <Icon size={14} aria-hidden />
      {presentation.label}
    </span>
  );
}

function ProgressCell({
  teacher,
  foundation,
}: {
  teacher: OrganizationTeacherQualification;
  foundation?: OrganizationTeacherFoundationProgress;
}) {
  const step1Raw = teacher.progress_percentage;
  const isValid = Number.isFinite(step1Raw) && step1Raw >= 0 && step1Raw <= 100;
  if (!isValid) return <span className="text-sm text-[#687371]">غير متاح</span>;

  const step1Pct = teacher.status === "accepted" ? 100 : step1Raw;
  const step2Pct =
    teacher.status === "accepted" ? (foundation?.progress_percentage ?? 0) : 0;
  const progress = Math.round((step1Pct + step2Pct) / 2);
  const isFullyPassed =
    teacher.status === "accepted" &&
    (Boolean(foundation?.is_fully_activated) || progress >= 100);

  if (isFullyPassed) {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#d1f6e7] px-3 py-1 text-xs font-bold text-[#006b4d]">
        <Check size={13} aria-hidden />
        <span>تم اعتماد الاجتياز</span>
      </span>
    );
  }

  return (
    <div className="min-w-[140px]">
      <div className="flex items-center gap-2">
        <bdi dir="ltr" className="w-10 shrink-0 text-xs font-semibold text-[#181d1c]">{progress}%</bdi>
        <div className="h-2 min-w-14 flex-1 overflow-hidden rounded-full bg-[#e5e9e7]" role="progressbar" aria-label={`نسبة تأهيل ${teacher.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="h-full rounded-full bg-[#00655c] transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <p className="mt-1 text-[10px] text-[#687371]">
        تأهيل {step1Pct}% · تأسيس {step2Pct}%
      </p>
    </div>
  );
}

function QualificationRowView({
  row,
  foundation,
  actions,
  busy,
  onApprove,
  onReject,
  onViewStages,
}: {
  row: QualificationRow;
  foundation?: OrganizationTeacherFoundationProgress;
  actions: ReactNode;
  busy: boolean;
  onApprove: () => void;
  onReject: () => void;
  onViewStages: () => void;
}) {
  const approval = getQualificationApprovalLabel(row.teacher);
  const approvalIcon = row.teacher.status === "accepted"
    ? { src: "/qualification-approved.svg", width: 18, height: 18 }
    : row.teacher.status === "rejected"
      ? { src: "/qualification-rejected.svg", width: 16, height: 16 }
      : row.teacher.status === "pending"
        ? { src: "/qualification-pending.svg", width: 15, height: 18 }
        : null;
  const approvalClass = row.teacher.status === "accepted"
    ? "font-medium text-[#008075]"
    : row.teacher.status === "rejected"
      ? "font-medium text-[#ba1a1a]"
      : approval === "قيد المراجعة"
        ? "font-medium text-[#8f5400]"
        : "text-[#53605d]";
  return (
    <tr className="align-middle transition-colors hover:bg-[#fbfdfc]">
      <th scope="row" className="max-w-[210px] px-4 py-4 text-right text-sm font-semibold text-[#181d1c] sm:px-5">{row.teacher.name}</th>
      <td className="max-w-[270px] whitespace-normal px-3 py-4 text-sm leading-6 text-[#3e4947]">{getCurrentQualificationPoint(row.teacher, foundation)}</td>
      <td className="max-w-[210px] whitespace-normal px-3 py-4 text-center text-sm leading-6 text-[#3e4947]">
        {row.programs === null ? <span className="text-[#687371]">غير متاح في بيانات البرامج</span> : row.programs.length ? row.programs.join("، ") : <span className="text-[#687371]">لا توجد برامج مسندة</span>}
      </td>
      <td className="px-3 py-4"><ProgressCell teacher={row.teacher} foundation={foundation} /></td>
      <td className="px-3 py-4 text-center">
        {row.teacher.status === "pending" ? (
          <div className="inline-flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={onApprove}
              title="قبول التأهيل"
              aria-label={`قبول تأهيل ${row.teacher.name}`}
              className="inline-flex size-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
            >
              <Check size={16} aria-hidden />
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onReject}
              title="رفض التأهيل"
              aria-label={`رفض تأهيل ${row.teacher.name}`}
              className="inline-flex size-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        ) : (
          <QualificationBadge teacher={row.teacher} />
        )}
      </td>
      <td className="px-3 py-4 text-center">
        {row.teacher.status !== "accepted" ? (
          <span className="inline-flex rounded-full bg-[#edf1ef] px-2.5 py-1 text-xs font-semibold text-[#53605d]">
            مغلق
          </span>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            {foundation && (foundation.pending_review_count ?? 0) > 0 ? (
              <Link
                href={`/organization/teacher-foundation/corrections?teacher_slug=${encodeURIComponent(row.teacher.slug)}`}
                className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 hover:bg-amber-200"
              >
                {foundation.pending_review_count} بانتظار التصحيح
              </Link>
            ) : null}
            <button
              type="button"
              onClick={onViewStages}
              className="rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] px-2.5 py-1 text-[11px] font-semibold text-[#00655c] hover:bg-[#e4efec]"
            >
              عرض المراحل
            </button>
          </div>
        )}
      </td>
      <td className="px-3 py-3">{actions}</td>
    </tr>
  );
}

function Pagination({ page, lastPage, onPageChange }: { page: number; lastPage: number; onPageChange: (page: number) => void }) {
  if (lastPage <= 1) return null;
  return (
    <nav className="flex items-center gap-1" aria-label="صفحات متابعة التأهيل">
      <button type="button" onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page <= 1} aria-label="الصفحة السابقة" className="flex size-9 items-center justify-center rounded-lg text-[#53605d] hover:bg-[#edf3f1] disabled:cursor-not-allowed disabled:opacity-40">‹</button>
      <span aria-live="polite" className="min-w-20 text-center text-sm text-[#53605d]">{page} / {lastPage}</span>
      <button type="button" onClick={() => onPageChange(Math.min(lastPage, page + 1))} disabled={page >= lastPage} aria-label="الصفحة التالية" className="flex size-9 items-center justify-center rounded-lg text-[#53605d] hover:bg-[#edf3f1] disabled:cursor-not-allowed disabled:opacity-40">›</button>
    </nav>
  );
}

export default function OrganizationTeacherQualificationsPage({ organizationName, initialSearch = "", initialFilter = "all", initialPage = 1 }: { organizationName: string; initialSearch?: string; initialFilter?: QualificationFilter; initialPage?: number }) {
  const router = useRouter();
  const [filter, setFilter] = useState<QualificationFilter>(initialFilter);
  const [foundationFilter, setFoundationFilter] = useState<
    "all" | "in_progress" | "pending_review" | "activated"
  >("all");
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [page, setPage] = useState(initialPage);
  const [retry, setRetry] = useState(0);
  const [totalTeachersCount, setTotalTeachersCount] = useState<number | null>(null);
  const [state, setState] = useState<PageState>({ status: "loading" });
  const [foundationMap, setFoundationMap] = useState<Record<string, OrganizationTeacherFoundationProgress>>({});
  const [stagesTeacher, setStagesTeacher] = useState<{ slug: string; name: string } | null>(null);
  const [courses, setCourses] = useState<OrganizationCourse[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [coursesError, setCoursesError] = useState("");
  const [modalTeacher, setModalTeacher] = useState<OrganizationTeacher | null>(null);
  const [confirmStatusTeacher, setConfirmStatusTeacher] = useState<OrganizationTeacher | null>(null);
  const [uncertainStatusSlug, setUncertainStatusSlug] = useState("");
  const [confirmApprovalTeacher, setConfirmApprovalTeacher] = useState<OrganizationTeacherQualification | null>(null);
  const [uncertainApprovalSlug, setUncertainApprovalSlug] = useState("");
  const [rejectTeacher, setRejectTeacher] = useState<OrganizationTeacherQualification | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionReasonError, setRejectionReasonError] = useState("");
  const [busySlug, setBusySlug] = useState("");
  const [loadingTeacherSlug, setLoadingTeacherSlug] = useState("");
  const requestKey = `${filter}:${search}:${page}:${retry}`;

  const replaceListQuery = useCallback((next: { search?: string; status?: QualificationFilter; page?: number }) => {
    const params = new URLSearchParams();
    if (next.search) params.set("search", next.search);
    if (next.status && next.status !== "all") params.set("status", next.status);
    if (next.page && next.page > 1) params.set("page", String(next.page));
    router.replace(`/organization/teacher-qualifications${params.size ? `?${params.toString()}` : ""}`, { scroll: false });
  }, [router]);

  const updateAccountRow = (teacher: OrganizationTeacher) => {
    setState((current) => current.status === "success"
      ? { ...current, rows: current.rows.map((row) => row.teacher.slug === teacher.slug ? { ...row, account: teacher, programs: teacher.courses.map((course) => course.title) } : row) }
      : current);
  };

  async function loadCourses() {
    setCoursesLoading(true);
    setCoursesError("");
    try {
      const response = await getOrganizationCourses();
      if (!response.success || !Array.isArray(response.data)) throw new Error(response.message || "تعذر تحميل البرامج.");
      setCourses(response.data);
    } catch (error) {
      setCoursesError(getOrganizationTeacherError(error, "تعذر تحميل برامج الجهة.").message);
    } finally {
      setCoursesLoading(false);
    }
  }

  async function openEdit(teacherSlug: string) {
    setLoadingTeacherSlug(teacherSlug);
    try {
      const [teacher] = await Promise.all([getOrganizationTeacher(teacherSlug), courses.length ? Promise.resolve(null) : loadCourses()]);
      setModalTeacher(teacher);
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر تحميل بيانات المعلم للتعديل.").message);
    } finally {
      setLoadingTeacherSlug("");
    }
  }

  async function saveTeacher(teacher: OrganizationTeacher) {
    setModalTeacher(null);
    toast.success(`تم تحديث بيانات المعلم «${teacher.name}» بنجاح.`);
    setRetry((value) => value + 1);
    router.refresh();
  }

  async function toggleAccountStatus() {
    if (!confirmStatusTeacher) return;
    const target = confirmStatusTeacher;
    setBusySlug(target.slug);
    try {
      const result = await toggleOrganizationTeacherStatus(target.slug);
      updateAccountRow({ ...target, is_active: result.is_active });
      setConfirmStatusTeacher(null);
      setUncertainStatusSlug("");
      toast.success(result.message);
      setRetry((value) => value + 1);
      router.refresh();
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر تحديث حالة المعلم.").message);
      try {
        const latestTeacher = await getOrganizationTeacher(target.slug);
        updateAccountRow(latestTeacher);
        setConfirmStatusTeacher(null);
        setUncertainStatusSlug("");
        setRetry((value) => value + 1);
      } catch {
        setUncertainStatusSlug(target.slug);
      }
    } finally {
      setBusySlug("");
    }
  }

  async function refreshUncertainStatus() {
    if (!confirmStatusTeacher) return;
    setBusySlug(confirmStatusTeacher.slug);
    try {
      const teacher = await getOrganizationTeacher(confirmStatusTeacher.slug);
      updateAccountRow(teacher);
      setConfirmStatusTeacher(null);
      setUncertainStatusSlug("");
      setRetry((value) => value + 1);
      toast.success("تم التحقق من حالة الحساب الحالية.");
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر التحقق من حالة الحساب.").message);
    } finally {
      setBusySlug("");
    }
  }

  async function approveQualification() {
    if (!confirmApprovalTeacher) return;
    const target = confirmApprovalTeacher;
    setBusySlug(target.slug);
    try {
      const response = await approveOrganizationTeacherQualification(target.slug);
      setConfirmApprovalTeacher(null);
      setUncertainApprovalSlug("");
      toast.success(response.message || "تم اعتماد تأهيل المعلم بنجاح.");
      setRetry((value) => value + 1);
      router.refresh();
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر اعتماد تأهيل المعلم.").message);
      try {
        const current = await getOrganizationTeacherQualification(target.slug);
        if (current.data.status === "accepted") {
          setConfirmApprovalTeacher(null);
          setUncertainApprovalSlug("");
          setRetry((value) => value + 1);
        } else if (current.data.status === "pending") {
          setUncertainApprovalSlug("");
        } else {
          setConfirmApprovalTeacher(null);
          setUncertainApprovalSlug("");
          setRetry((value) => value + 1);
        }
      } catch {
        setUncertainApprovalSlug(target.slug);
      }
    } finally {
      setBusySlug("");
    }
  }

  async function submitRejectQualification() {
    if (!rejectTeacher) return;
    const trimmedReason = rejectionReason.trim();
    if (!trimmedReason) {
      setRejectionReasonError("يرجى كتابة سبب الرفض.");
      return;
    }
    const target = rejectTeacher;
    setBusySlug(target.slug);
    setRejectionReasonError("");
    try {
      const response = await reviewOrganizationTeacherQualification(target.slug, "rejected", trimmedReason);
      setRejectTeacher(null);
      setRejectionReason("");
      toast.success(response.message || "تم رفض تأهيل المعلم.");
      setRetry((value) => value + 1);
      router.refresh();
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر رفض تأهيل المعلم.").message);
    } finally {
      setBusySlug("");
    }
  }

  async function refreshUncertainApproval() {
    if (!confirmApprovalTeacher) return;
    const target = confirmApprovalTeacher;
    setBusySlug(target.slug);
    try {
      const current = await getOrganizationTeacherQualification(target.slug);
      setUncertainApprovalSlug("");
      if (current.data.status === "accepted") {
        setConfirmApprovalTeacher(null);
        setRetry((value) => value + 1);
        toast.success("التأهيل معتمد بالفعل.");
      } else if (current.data.status === "pending") {
        toast.info("تم التحقق من الحالة. لم يُعتمد التأهيل بعد ويمكنك إعادة المحاولة.");
      } else {
        setConfirmApprovalTeacher(null);
        setRetry((value) => value + 1);
        toast.info("تغيرت حالة التأهيل، وتم تحديث القائمة.");
      }
    } catch (error) {
      toast.error(getTeacherQualificationsError(error).message);
    } finally {
      setBusySlug("");
    }
  }

  const setSearchAndPage = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const value = searchInput.trim();
      setSearch(value);
      setPage(1);
      replaceListQuery({ search: value, status: filter, page: 1 });
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [filter, replaceListQuery, searchInput]);

  const load = useCallback(async (signal: AbortSignal) => {
    const serverStatus: TeacherQualificationStatus | undefined = filter === "all" ? undefined : filter;

    const [qualifications, teachers] = await Promise.all([
      getOrganizationTeacherQualifications({ page, per_page: PAGE_SIZE, search, status: serverStatus }, signal),
      getOrganizationTeachers({ page, per_page: PAGE_SIZE, search, status: serverStatus }, signal),
    ]);

    return {
      rows: mergeRows(qualifications.data, teachers.data),
      total: qualifications.pagination.total,
      page: qualifications.pagination.current_page,
      lastPage: qualifications.pagination.last_page,
      localPagination: false,
      organizationTeachersCount: teachers.pagination.total,
    };
  }, [filter, page, search]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void load(controller.signal)
      .then((result) => {
        if (!active) return;
        if (result.page !== page) {
          setPage(result.page);
          replaceListQuery({ search, status: filter, page: result.page });
        }
        if (filter === "all" && !search && result.page === 1) {
          setTotalTeachersCount(result.total);
        }
        setState({ status: "success", key: requestKey, ...result });
        const accepted = result.rows.filter((r) => r.teacher.status === "accepted");
        if (accepted.length > 0) {
          void Promise.all(
            accepted.map(async (r) => {
              try {
                const data = await getOrganizationTeacherFoundationProgress(r.teacher.slug, controller.signal);
                return [r.teacher.slug, data] as const;
              } catch {
                return null;
              }
            }),
          ).then((entries) => {
            if (!active) return;
            const updates: Record<string, OrganizationTeacherFoundationProgress> = {};
            for (const entry of entries) {
              if (entry) updates[entry[0]] = entry[1];
            }
            if (Object.keys(updates).length > 0) {
              setFoundationMap((prev) => ({ ...prev, ...updates }));
            }
          });
        }
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof DOMException && error.name === "AbortError")) return;
        const result = getTeacherQualificationsError(error);
        setState({ status: "error", key: requestKey, ...result });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [filter, load, page, replaceListQuery, requestKey, retry, search]);

  const currentState = state.status !== "loading" && state.key === requestKey ? state : null;

  const pageNumbers = useMemo(() => {
    if (currentState?.status !== "success") return { page: 1, lastPage: 1 };
    return { page: currentState.page, lastPage: currentState.lastPage };
  }, [currentState]);

  const resetFilters = () => {
    setSearchAndPage("");
    setSearch("");
    setFilter("all");
    setFoundationFilter("all");
    replaceListQuery({});
  };

  const visibleRows = useMemo(() => {
    if (currentState?.status !== "success") return [];
    if (foundationFilter === "all") return currentState.rows;
    return currentState.rows.filter((row) => {
      if (row.teacher.status !== "accepted") return false;
      const f = foundationMap[row.teacher.slug];
      if (!f) return false;
      if (foundationFilter === "activated") return f.is_fully_activated;
      if (foundationFilter === "pending_review") {
        return (f.pending_review_count ?? 0) > 0;
      }
      return !f.is_fully_activated;
    });
  }, [currentState, foundationFilter, foundationMap]);

  const summaryStats = useMemo(() => {
    if (currentState?.status !== "success") {
      return { total: totalTeachersCount ?? 0, pendingStep1: 0, inFoundation: 0, activated: 0 };
    }
    const pendingStep1 = currentState.rows.filter((r) => r.teacher.status === "pending").length;
    let inFoundation = 0;
    let activated = 0;
    for (const r of currentState.rows) {
      if (r.teacher.status !== "accepted") continue;
      const f = foundationMap[r.teacher.slug];
      if (f?.is_fully_activated) activated += 1;
      else inFoundation += 1;
    }
    return {
      total: totalTeachersCount ?? currentState.total,
      pendingStep1,
      inFoundation,
      activated,
    };
  }, [currentState, foundationMap, totalTeachersCount]);

  return (
    <div className="min-h-[420px] min-w-0">
      <nav aria-label="مسار التصفح" className="mb-4">
        <ol className="inline-flex flex-wrap items-center gap-2 text-sm text-[#53605d]">
          <li><Link href="/organization/dashboard" className="transition hover:text-[#007c70]">لوحة الجهة</Link></li>
          <li aria-hidden="true" className="text-[#81908c]"><ChevronLeft size={14} /></li>
          <li aria-current="page" className="font-medium text-[#53605d]">متابعة تأهيل المعلمين</li>
        </ol>
      </nav>
      <PageHeading count={totalTeachersCount} />

      {currentState?.status === "success" ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#d7e1de] bg-white p-4 shadow-2xs">
            <p className="text-xs font-medium text-[#687371]">إجمالي المعلمين</p>
            <p className="mt-1 text-2xl font-bold text-[#181d1c]">{summaryStats.total}</p>
          </div>
          <div className="rounded-xl border border-[#d7e1de] bg-white p-4 shadow-2xs">
            <p className="text-xs font-medium text-[#687371]">بانتظار مراجعة التأهيل</p>
            <p className="mt-1 text-2xl font-bold text-[#8f5400]">{summaryStats.pendingStep1}</p>
          </div>
          <div className="rounded-xl border border-[#d7e1de] bg-white p-4 shadow-2xs">
            <p className="text-xs font-medium text-[#687371]">قيد مسار التأسيس</p>
            <p className="mt-1 text-2xl font-bold text-[#00655c]">{summaryStats.inFoundation}</p>
          </div>
          <div className="rounded-xl border border-[#d7e1de] bg-white p-4 shadow-2xs">
            <p className="text-xs font-medium text-[#687371]">مفعّل بالكامل</p>
            <p className="mt-1 text-2xl font-bold text-[#006b4d]">{summaryStats.activated}</p>
          </div>
        </div>
      ) : null}

      {currentState?.status === "error" ? (
        <section role="alert" className="mt-6 flex flex-col items-center rounded-xl border border-[#d7e1de] bg-white px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-[#fff0e8] text-[#a63c16]"><AlertCircle size={22} aria-hidden /></span>
          <h2 className="mt-4 text-lg font-semibold text-[#181d1c]">{currentState.kind === "forbidden" ? "لا يمكن الوصول إلى بيانات التأهيل" : "تعذر تحميل متابعة التأهيل"}</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#53605d]">{currentState.message}</p>
          {currentState.kind === "unauthorized" ? <Link href="/login?redirect=%2Forganization%2Fteacher-qualifications" className="mt-5 rounded-lg bg-[#00655c] px-5 py-2.5 text-sm font-semibold text-white">تسجيل الدخول</Link> : currentState.kind === "error" ? <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-5 rounded-lg bg-[#00655c] px-5 py-2.5 text-sm font-semibold text-white">إعادة المحاولة</button> : null}
        </section>
      ) : null}

      {currentState?.status === "success" && currentState.total === 0 && !search && filter === "all" ? (
        <QualificationEmptyState organizationName={organizationName} hasTeachers={currentState.organizationTeachersCount > 0} />
      ) : null}

      {(!currentState || (currentState.status === "success" && !(currentState.total === 0 && !search && filter === "all"))) ? (
        <section aria-busy={!currentState} className="mt-3 overflow-hidden rounded-xl border border-[#bdc9c6] bg-white shadow-[0_1px_2px_rgba(24,29,28,0.03)]" aria-label="جدول متابعة تأهيل المعلمين">
          <div className="flex flex-col gap-3 border-b border-[#d5dfdc] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="relative w-full sm:max-w-[240px]">
              <Search size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#53605d]" aria-hidden />
              <input type="search" value={searchInput} onChange={(event) => setSearchAndPage(event.target.value)} placeholder="بحث باسم المعلم" aria-label="بحث باسم المعلم" className="h-10 w-full rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] py-2 pl-9 pr-9 text-sm text-[#181d1c] outline-none placeholder:text-[#7b8582] focus:border-[#007c70] focus:ring-2 focus:ring-[#007c70]/10" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] p-1" aria-label="تصفية حسب حالة التأهيل">
                {filters.map((item) => (
                  <button key={item.key} type="button" onClick={() => { setFilter(item.key); setPage(1); replaceListQuery({ search, status: item.key, page: 1 }); }} aria-pressed={filter === item.key} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#00655c] ${filter === item.key ? "bg-[#00655c] text-white" : "text-[#3e4947] hover:bg-white"}`}>
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-auto">
                <select
                  value={foundationFilter}
                  onChange={(e) => setFoundationFilter(e.target.value as typeof foundationFilter)}
                  aria-label="تصفية حسب مسار التأسيس"
                  className="h-10 w-full appearance-none rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] pr-3 pl-9 text-xs font-medium text-[#181d1c] outline-none focus:border-[#007c70]"
                >
                  <option value="all">كل حالات التأسيس</option>
                  <option value="in_progress">قيد التأسيس</option>
                  <option value="pending_review">بانتظار تصحيح التأسيس</option>
                  <option value="activated">مفعّل بالكامل</option>
                </select>
                <ChevronDown size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#53605d]" aria-hidden />
              </div>
            </div>
          </div>

          {!currentState ? (
            <div className="flex min-h-[280px] items-center justify-center border-t border-[#e5ebe9] px-5 py-10">
              <BookLoader label="جارٍ تحميل بيانات التأهيل" />
            </div>
          ) : visibleRows.length === 0 ? (
            <NoResults onReset={resetFilters} />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[960px] border-collapse text-right">
                  <thead className="bg-[#f0f5f2] text-xs font-semibold text-[#3e4947]">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-right sm:px-5">المعلم</th>
                      <th scope="col" className="px-3 py-3 text-right">نقطة الوصول في التأهيل</th>
                      <th scope="col" className="px-3 py-3 text-center">البرنامج</th>
                      <th scope="col" className="px-3 py-3 text-right">نسبة التأهيل</th>
                      <th scope="col" className="px-3 py-3 text-center">التأهيل والاعتماد</th>
                      <th scope="col" className="px-3 py-3 text-center">مسار التأسيس</th>
                      <th scope="col" className="min-w-[190px] px-3 py-3 text-right">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5ebe9]">
                    {visibleRows.map((row) => {
                      const returnQuery = new URLSearchParams({ returnFilter: filter, returnPage: String(page), ...(search ? { returnSearch: search } : {}) });
                      return <QualificationRowView key={row.teacher.slug} row={row} foundation={foundationMap[row.teacher.slug]} busy={busySlug === row.teacher.slug} onApprove={() => setConfirmApprovalTeacher(row.teacher)} onReject={() => { setRejectionReason(""); setRejectionReasonError(""); setRejectTeacher(row.teacher); }} onViewStages={() => setStagesTeacher({ slug: row.teacher.slug, name: row.teacher.name })} actions={<TeacherQualificationActions
                        qualification={row.teacher}
                        account={row.account}
                        detailsHref={`/organization/teacher-qualifications/${encodeURIComponent(row.teacher.slug)}?${returnQuery.toString()}`}
                        loading={loadingTeacherSlug === row.teacher.slug}
                        busy={busySlug === row.teacher.slug}
                        onEdit={() => void openEdit(row.teacher.slug)}
                        onApprove={() => setConfirmApprovalTeacher(row.teacher)}
                        onToggleStatus={() => row.account && setConfirmStatusTeacher(row.account)}
                      />} />;
                    })}
                  </tbody>
                </table>
              </div>
              <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#e5ebe9] px-4 py-3 text-xs text-[#53605d] sm:flex-row sm:px-5">
                <span>عرض {currentState.rows.length ? (currentState.page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(currentState.page * PAGE_SIZE, currentState.total)} من {currentState.total} معلم</span>
                <Pagination page={pageNumbers.page} lastPage={pageNumbers.lastPage} onPageChange={(nextPage) => { setPage(nextPage); replaceListQuery({ search, status: filter, page: nextPage }); }} />
              </footer>
            </>
          )}
        </section>
      ) : null}
      {modalTeacher ? <TeacherModal key={modalTeacher.slug} teacher={modalTeacher} courses={courses} coursesLoading={coursesLoading} coursesError={coursesError} onRetryCourses={() => void loadCourses()} onClose={() => setModalTeacher(null)} onSaved={(teacher) => saveTeacher(teacher)} /> : null}
      {confirmStatusTeacher ? <ConfirmStatusModal teacher={confirmStatusTeacher} isActive={confirmStatusTeacher.is_active} busy={busySlug === confirmStatusTeacher.slug} uncertain={uncertainStatusSlug === confirmStatusTeacher.slug} onClose={() => setConfirmStatusTeacher(null)} onConfirm={() => void toggleAccountStatus()} onRefresh={() => void refreshUncertainStatus()} /> : null}
      {confirmApprovalTeacher ? <QualificationApprovalModal teacherName={confirmApprovalTeacher.name} busy={busySlug === confirmApprovalTeacher.slug} uncertain={uncertainApprovalSlug === confirmApprovalTeacher.slug} onRefresh={() => void refreshUncertainApproval()} onClose={() => { setConfirmApprovalTeacher(null); setUncertainApprovalSlug(""); }} onConfirm={() => void approveQualification()} /> : null}
      {rejectTeacher ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4">
          <section role="alertdialog" aria-modal="true" aria-labelledby="reject-qualification-title" className="w-full max-w-md overflow-hidden rounded-2xl border border-[#d7e1de] bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#e5ebe9] px-5 py-4">
              <h2 id="reject-qualification-title" className="text-base font-bold text-[#181d1c]">تأكيد رفض تأهيل المعلم</h2>
              <button type="button" disabled={busySlug === rejectTeacher.slug} onClick={() => setRejectTeacher(null)} aria-label="إغلاق" className="rounded-full p-1.5 text-[#53605d] hover:bg-[#f0f5f2]"><X size={18} aria-hidden /></button>
            </header>
            <div className="space-y-4 p-5">
              <p className="text-sm leading-6 text-[#3e4947]">هل أنت متأكد من رفض تأهيل <strong>{rejectTeacher.name}</strong>؟</p>
              <div>
                <label htmlFor="reject-qualification-reason" className="mb-1.5 block text-sm font-semibold text-[#181d1c]">
                  سبب الرفض <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="reject-qualification-reason"
                  rows={3}
                  disabled={busySlug === rejectTeacher.slug}
                  value={rejectionReason}
                  onChange={(e) => {
                    setRejectionReason(e.target.value);
                    if (rejectionReasonError) setRejectionReasonError("");
                  }}
                  placeholder="اكتب سبب رفض تأهيل المعلم..."
                  className="w-full rounded-xl border border-[#bdc9c6] bg-[#fafcfb] p-3 text-sm text-[#181d1c] outline-none focus:border-[#00655c]"
                />
                {rejectionReasonError ? (
                  <p className="mt-1 text-xs font-medium text-rose-600">{rejectionReasonError}</p>
                ) : null}
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" disabled={busySlug === rejectTeacher.slug} onClick={() => { setRejectTeacher(null); setRejectionReason(""); setRejectionReasonError(""); }} className="rounded-xl border border-[#d4dfdc] px-4 py-2 text-sm font-semibold hover:bg-[#f4f8f7]">إلغاء</button>
                <button type="button" disabled={busySlug === rejectTeacher.slug} onClick={() => void submitRejectQualification()} className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
                  {busySlug === rejectTeacher.slug ? "جارٍ الحفظ…" : "تأكيد الرفض"}
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : null}
      {stagesTeacher ? <OrganizationTeacherFoundationStagesModal teacherSlug={stagesTeacher.slug} teacherName={stagesTeacher.name} onClose={() => setStagesTeacher(null)} /> : null}
    </div>
  );
}
