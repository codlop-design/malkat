"use client";

import {
  AlertCircle,
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Eye,
  Hourglass,
  Layers,
  LockKeyhole,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import BookLoader from "@/src/components/BookLoader";
import SearchableSelect from "@/src/components/SearchableSelect";
import { getOrganizationStudents, getOrganizationStudentError } from "@/src/features/organization/api/organizationStudentsClient";
import { getOrganizationStudentStages } from "@/src/features/organization/api/progressClient";
import { getOrganizationTeachers } from "@/src/features/organization/api/teachersClient";
import type {
  OrganizationStudentProgress,
  OrganizationStudentStagesData,
  OrganizationStudentsListResponse,
} from "@/src/features/organization/types/progress";
import type { OrganizationTeacher } from "@/src/features/organization/types/teachers";

type StudentLoadState =
  | { key: string; status: "loading" }
  | { key: string; status: "success"; result: OrganizationStudentsListResponse }
  | { key: string; status: "error"; message: string; code?: number };

type TeacherLoadState =
  | { status: "loading" }
  | { status: "success"; teachers: OrganizationTeacher[] }
  | { status: "error"; message: string };

const PAGE_SIZE = 10;
const inputClass = "h-11 w-full min-w-0 rounded-[9px] border border-[#bdc9c6] bg-[#f0f5f2] px-3 text-sm text-[#181d1c] outline-none transition placeholder:text-[#707d79] focus:border-[#007c70] focus:ring-2 focus:ring-[#007c70]/10 disabled:cursor-not-allowed disabled:opacity-60";

function LoadingTable() {
  return (
    <div className="overflow-hidden" aria-label="جارٍ تحميل بيانات الطلاب">
      <div className="h-11 animate-pulse border-b border-[#bdc9c6] bg-[#f0f5f2]" />
      <div className="space-y-0 divide-y divide-[#e6ecea]">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="grid h-[64px] grid-cols-6 items-center gap-4 px-4">
            {Array.from({ length: 6 }, (_, cell) => <div key={cell} className="h-3 animate-pulse rounded-full bg-[#edf2f0]" />)}
          </div>
        ))}
      </div>
    </div>
  );
}

function SubmissionStatus({ student }: { student: OrganizationStudentProgress }) {
  const statusMap = {
    accepted: {
      label: student.last_submission_status_label || "مقبول",
      className: "text-[#007c70]",
      icon: <BadgeCheck size={16} aria-hidden />,
    },
    pending: {
      label: student.last_submission_status_label || "منتظر التصحيح",
      className: "text-[#a05a00]",
      icon: <Hourglass size={15} aria-hidden />,
    },
    rejected: {
      label: student.last_submission_status_label || "يعيد",
      className: "text-[#c51620]",
      icon: <RotateCcw size={15} aria-hidden />,
    },
  } as const;

  const status = student.last_submission_status ? statusMap[student.last_submission_status] : null;
  if (!status) {
    return (
      <span className="inline-flex items-center gap-2 text-sm text-[#687371]">
        <CircleHelp size={15} aria-hidden />
        {student.last_submission_status_label || "لا يوجد تسليم مسجل"}
      </span>
    );
  }
  return <span className={`inline-flex items-center gap-2 text-sm font-medium ${status.className}`}>{status.icon}{status.label}</span>;
}

type StagesModalState =
  | { status: "loading"; student: OrganizationStudentProgress }
  | { status: "success"; student: OrganizationStudentProgress; data: OrganizationStudentStagesData }
  | { status: "error"; student: OrganizationStudentProgress; message: string };

function stageStatusBadge(status: string) {
  switch (status) {
    case "completed":
      return { label: "مكتملة", className: "bg-[#d3f7e8] text-[#00513e]" };
    case "in_progress":
      return { label: "قيد التقدم", className: "bg-[#d9f3ee] text-[#00655c]" };
    case "pending":
      return { label: "قيد المراجعة", className: "bg-[#fff0c7] text-[#8a5b00]" };
    case "rejected":
      return { label: "مرفوضة", className: "bg-[#fde4db] text-[#984c35]" };
    case "locked":
      return { label: "مغلقة", className: "bg-[#edf1ef] text-[#66716e]" };
    default:
      return { label: status, className: "bg-[#edf1ef] text-[#66716e]" };
  }
}

function examTypeLabel(type: string) {
  switch (type) {
    case "performance_task":
      return "مهمة أدائية";
    case "assessment":
      return "تقويم";
    case "lesson_quiz":
      return "اختبار درس";
    case "content_quiz":
      return "اختبار محتوى";
    case "stage_exam":
      return "اختبار مرحلة";
    case "final_exam":
      return "الاختبار النهائي";
    default:
      return type;
  }
}

function examSortOrder(exam: { type: string; category?: string | null }) {
  if (exam.type === "lesson_quiz" || exam.type === "content_quiz") {
    return 0;
  }
  if (exam.category === "performance_task" || exam.type === "performance_task") {
    return 1;
  }
  return 2;
}

function examStatusBadge(status: string) {
  switch (status) {
    case "passed":
      return { label: "ناجح", className: "bg-[#d3f7e8] text-[#006b4f]" };
    case "failed":
    case "rejected":
      return { label: "راسب / مرفوض", className: "bg-[#fde8e6] text-[#a23e36]" };
    case "pending":
      return { label: "قيد المراجعة", className: "bg-[#ffe8c2] text-[#8f5400]" };
    case "not_started":
      return { label: "لم يبدأ", className: "bg-[#edf1ef] text-[#66716e]" };
    default:
      return { label: status, className: "bg-[#edf1ef] text-[#66716e]" };
  }
}

function StudentProgressRow({
  student,
  organizationName,
  onViewStages,
}: {
  student: OrganizationStudentProgress;
  organizationName: string;
  onViewStages: (student: OrganizationStudentProgress) => void;
}) {
  const percentage = Math.max(0, Math.min(100, student.progress_percentage));
  const responsibleTeacher = student.teacher?.name ?? `${organizationName} — متابعة مباشرة`;

  return (
    <tr className="border-b border-[#e6ecea] last:border-b-0 hover:bg-[#fbfdfc]">
      <th scope="row" className="max-w-64 px-4 py-4 text-right font-semibold text-[#181d1c]">
        <span className="block truncate" title={student.name}>{student.name}</span>
      </th>
      <td className="max-w-64 px-4 py-4 text-sm text-[#3e4947]">
        <span className="block truncate" title={responsibleTeacher}>{responsibleTeacher}</span>
      </td>
      <td className="px-4 py-4 text-sm font-medium text-[#00594f]">{student.current_stage ?? "لا توجد مرحلة حالية"}</td>
      <td className="px-4 py-4">
        <div className="flex min-w-40 items-center gap-3">
          <span className="w-10 shrink-0 text-xs tabular-nums text-[#181d1c]">{student.progress_percentage}%</span>
          <div className="h-[7px] min-w-12 flex-1 overflow-hidden rounded-full bg-[#e3eae7]" role="progressbar" aria-label={`نسبة إنجاز ${student.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}>
            <div className="h-full rounded-full bg-[#007c70] transition-[width] duration-300" style={{ width: `${percentage}%` }} />
          </div>
        </div>
      </td>
      <td className="px-4 py-4"><SubmissionStatus student={student} /></td>
      <td className="px-4 py-4 text-left">
        <button
          type="button"
          onClick={() => onViewStages(student)}
          className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] px-3 py-1.5 text-xs font-semibold text-[#00655c] transition hover:bg-[#e4efec]"
        >
          <Layers size={14} aria-hidden />
          <span>عرض المراحل</span>
        </button>
      </td>
    </tr>
  );
}

export default function OrganizationStudentsProgressPage({ organizationName }: { organizationName: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const teacherSlug = searchParams.get("teacher_slug") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
  const [retry, setRetry] = useState(0);
  const [teacherRetry, setTeacherRetry] = useState(0);
  const [students, setStudents] = useState<StudentLoadState>({ key: "", status: "loading" });
  const [teachers, setTeachers] = useState<TeacherLoadState>({ status: "loading" });
  const [stagesModal, setStagesModal] = useState<StagesModalState | null>(null);
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>({});
  const searchTimer = useRef<number | null>(null);
  const requestKey = JSON.stringify([search, teacherSlug, page, retry]);

  const updateQuery = useCallback((updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router]);

  useEffect(() => () => {
    if (searchTimer.current !== null) window.clearTimeout(searchTimer.current);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void getOrganizationStudents({
      page,
      per_page: PAGE_SIZE,
      ...(search ? { search } : {}),
      ...(teacherSlug ? { teacher_slug: teacherSlug } : {}),
    }, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (!result.success || !Array.isArray(result.data) || !result.pagination) throw new Error(result.message || "استجابة قائمة الطلاب غير صالحة.");
      setStudents({ key: requestKey, status: "success", result });
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      const parsed = getOrganizationStudentError(error, "تعذر تحميل متابعة الطلاب.");
      setStudents({ key: requestKey, status: "error", message: parsed.message, code: parsed.status });
    });
    return () => controller.abort();
  }, [page, requestKey, retry, search, teacherSlug]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function loadTeachers() {
      try {
        const firstPage = await getOrganizationTeachers({ page: 1, per_page: 100 }, controller.signal);
        if (!firstPage.success || !Array.isArray(firstPage.data)) throw new Error(firstPage.message || "تعذر تحميل قائمة المعلمين.");
        const pageNumbers = Array.from({ length: Math.max(0, firstPage.pagination.last_page - 1) }, (_, index) => index + 2);
        const remainder = await Promise.all(pageNumbers.map((nextPage) => getOrganizationTeachers({ page: nextPage, per_page: 100 }, controller.signal)));
        if (!active) return;
        setTeachers({ status: "success", teachers: [...firstPage.data, ...remainder.flatMap((response) => response.success && Array.isArray(response.data) ? response.data : [])] });
      } catch (error) {
        if (active) setTeachers({ status: "error", message: getOrganizationStudentError(error, "تعذر تحميل قائمة المعلمين.").message });
      }
    }
    void loadTeachers();
    return () => { active = false; controller.abort(); };
  }, [teacherRetry]);

  const currentStudents = students.key === requestKey ? students : { key: requestKey, status: "loading" as const };
  const result = currentStudents.status === "success" ? currentStudents.result : null;
  const total = result?.pagination.total;
  const currentPage = result?.pagination.current_page ?? page;
  const lastPage = result?.pagination.last_page ?? 1;

  function onSearchChange(value: string) {
    if (searchTimer.current !== null) window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => {
      updateQuery({ search: value.trim() || undefined, page: undefined });
    }, 350);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (searchTimer.current !== null) window.clearTimeout(searchTimer.current);
    const form = new FormData(event.currentTarget);
    updateQuery({ search: String(form.get("search") ?? "").trim() || undefined, page: undefined });
  }

  const clearFilters = () => {
    updateQuery({ search: undefined, teacher_slug: undefined, page: undefined });
  };

  const openStagesModal = useCallback((student: OrganizationStudentProgress) => {
    setExpandedStages({});
    setStagesModal({ status: "loading", student });
    void getOrganizationStudentStages(student.slug)
      .then((data) => {
        setStagesModal((current) =>
          current?.student.slug === student.slug
            ? { status: "success", student, data }
            : current,
        );
      })
      .catch((error: unknown) => {
        const parsed = getOrganizationStudentError(error, "تعذر تحميل مراحل الطالب.");
        setStagesModal((current) =>
          current?.student.slug === student.slug
            ? { status: "error", student, message: parsed.message }
            : current,
        );
      });
  }, []);

  return (
    <div className="min-w-0">
      <nav aria-label="مسار التصفح" className="mb-5">
        <ol className="inline-flex flex-wrap items-center gap-2 text-sm text-[#53605d]">
          <li><Link href="/organization/dashboard" className="transition hover:text-[#007c70]">لوحة الجهة</Link></li>
          <li aria-hidden="true" className="text-[#81908c]"><ChevronLeft size={14} /></li>
          <li aria-current="page" className="font-medium text-[#53605d]">متابعة الطلاب</li>
        </ol>
      </nav>
      <section className="mb-6 flex min-h-12 items-center justify-start rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7" aria-labelledby="students-progress-title">
        <div className="flex flex-wrap items-center gap-4">
          <h1 id="students-progress-title" className="text-2xl font-bold leading-tight text-white sm:text-3xl">متابعة الطلاب</h1>
          {typeof total === "number" ? <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white backdrop-blur-xs">{total} {total === 1 ? "طالب" : "طلاب"}</span> : <span aria-label="جارٍ تحميل عدد الطلاب" className="h-7 w-16 animate-pulse rounded-full bg-white/20" />}
        </div>
      </section>

      <section className="rounded-2xl border border-[#bdc9c6] bg-white" aria-label="متابعة تقدم الطلاب" aria-busy={currentStudents.status === "loading"}>
        <div className="grid grid-cols-1 gap-3 border-b border-[#bdc9c6] p-4 sm:grid-cols-2">
          <form onSubmit={submitSearch} className="relative min-w-0">
            <label htmlFor="students-progress-search" className="sr-only">بحث باسم الطالب</label>
            <Search size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#64716e]" aria-hidden />
            <input key={search} id="students-progress-search" name="search" defaultValue={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="بحث باسم الطالب..." className={`${inputClass} pr-10`} />
          </form>

          <div className="relative">
            <SearchableSelect
              ariaLabel="فلترة حسب المعلم"
              value={teacherSlug}
              disabled={teachers.status !== "success"}
              allLabel="كل المعلمين"
              searchPlaceholder="ابحث عن معلم..."
              triggerClassName="h-11 rounded-[9px]"
              options={
                teachers.status === "success"
                  ? teachers.teachers.map((teacher) => ({
                      value: teacher.slug,
                      label: `${teacher.name}${!teacher.is_active ? " — موقوف" : ""}`,
                    }))
                  : []
              }
              onChange={(next) =>
                updateQuery({ teacher_slug: next || undefined, page: undefined })
              }
            />
            {teachers.status === "error" ? <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#a23e36]" role="alert"><span>{teachers.message}</span><button type="button" onClick={() => { setTeachers({ status: "loading" }); setTeacherRetry((value) => value + 1); }} className="font-semibold underline">إعادة المحاولة</button></p> : null}
          </div>

        </div>

        {currentStudents.status === "loading" ? <LoadingTable /> : currentStudents.status === "error" ? (
          <div className="flex flex-col items-center gap-3 px-5 py-12 text-center" role="alert">
            <p className="max-w-xl text-sm leading-6 text-[#8b3830]">{currentStudents.message}</p>
            {currentStudents.code === 401 ? <Link href="/login?redirect=%2Forganization%2Fstudents-progress" className="rounded-lg border border-[#bdc9c6] px-4 py-2 text-sm font-semibold text-[#00655c]">تسجيل الدخول</Link> : currentStudents.code === 403 ? null : <button type="button" onClick={() => setRetry((value) => value + 1)} className="rounded-lg border border-[#bdc9c6] px-4 py-2 text-sm font-semibold text-[#00655c] hover:bg-[#f0f5f2]">إعادة المحاولة</button>}
          </div>
        ) : result?.data.length ? (
          <>
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[940px] border-collapse text-right text-sm">
                <thead className="bg-[#f0f5f2] text-[#3e4947]">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">اسم الطالب</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">المعلم</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">المرحلة الحالية</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">نسبة الإنجاز</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">حالة آخر تسليم</th>
                    <th scope="col" className="px-4 py-3 text-left font-semibold">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((student) => (
                    <StudentProgressRow
                      key={student.slug}
                      student={student}
                      organizationName={organizationName}
                      onViewStages={openStagesModal}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            {lastPage > 1 ? <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e4ebe8] bg-[#f7faf8] px-4 py-3 text-xs text-[#687371]">
              <span>عرض {result.pagination.from ?? 0}–{result.pagination.to ?? 0} من {result.pagination.total} طالب</span>
              <nav aria-label="صفحات متابعة الطلاب" className="flex items-center gap-2">
                <button type="button" disabled={currentPage <= 1} onClick={() => updateQuery({ page: String(currentPage - 1) })} className="flex size-9 items-center justify-center rounded-lg border border-[#d7e1de] bg-white disabled:opacity-40" aria-label="الصفحة السابقة"><ChevronRight size={16} aria-hidden /></button>
                <span aria-live="polite">{currentPage} / {lastPage}</span>
                <button type="button" disabled={currentPage >= lastPage} onClick={() => updateQuery({ page: String(currentPage + 1) })} className="flex size-9 items-center justify-center rounded-lg border border-[#d7e1de] bg-white disabled:opacity-40" aria-label="الصفحة التالية"><ChevronLeft size={16} aria-hidden /></button>
              </nav>
            </footer> : <footer className="border-t border-[#e4ebe8] px-4 py-3 text-xs text-[#687371]">عرض {result.pagination.from ?? 0}–{result.pagination.to ?? 0} من {result.pagination.total} طالب</footer>}
          </>
        ) : (
          <div className="flex flex-col items-center px-5 py-12 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-[#e6f2f0] text-[#00655c]"><Search size={23} aria-hidden /></span>
            <h2 className="mt-4 font-semibold text-[#181d1c]">{search || teacherSlug ? "لا توجد نتائج مطابقة" : "لا يوجد طلاب للمتابعة حاليًا"}</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#687371]">{search || teacherSlug ? "غيّر البحث أو اختر كل المعلمين لعرض نتائج أخرى." : "ستظهر هنا بيانات الطلاب المسجلين لدى الجهة أو المسندين إلى معلميها."}</p>
            {search || teacherSlug ? <button type="button" onClick={clearFilters} className="mt-4 rounded-lg border border-[#bdc9c6] px-4 py-2 text-sm font-medium text-[#00655c] hover:bg-[#f0f5f2]">مسح البحث والفلاتر</button> : <Link href="/organization/students" className="mt-4 rounded-lg border border-[#bdc9c6] px-4 py-2 text-sm font-medium text-[#00655c] hover:bg-[#f0f5f2]">إدارة الطلاب</Link>}
          </div>
        )}
      </section>

      {stagesModal ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setStagesModal(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-stages-modal-title"
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#d7e1de] bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between gap-3 border-b border-[#e5ebe9] px-5 py-4">
              <div className="min-w-0">
                <h2 id="student-stages-modal-title" className="truncate text-lg font-bold text-[#181d1c]">
                  مراحل واختبارات {stagesModal.student.name}
                </h2>
                <p className="mt-0.5 truncate text-xs text-[#687371]">
                  {stagesModal.status === "success" && stagesModal.data.student.teacher?.name
                    ? `المعلم: ${stagesModal.data.student.teacher.name}`
                    : stagesModal.student.teacher?.name
                      ? `المعلم: ${stagesModal.student.teacher.name}`
                      : organizationName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStagesModal(null)}
                aria-label="إغلاق"
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#53605d] hover:bg-[#f0f5f2]"
              >
                <X size={18} aria-hidden />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto bg-[#f7faf9] p-4 sm:p-6">
              {stagesModal.status === "loading" ? (
                <div className="flex min-h-60 items-center justify-center">
                  <BookLoader label="جارٍ تحميل مراحل الطالب" />
                </div>
              ) : stagesModal.status === "error" ? (
                <div role="alert" className="flex min-h-60 flex-col items-center justify-center gap-3 text-center">
                  <AlertCircle className="size-9 text-[#a23e36]" aria-hidden />
                  <p className="max-w-md text-sm text-[#8b3830]">{stagesModal.message}</p>
                  <button
                    type="button"
                    onClick={() => openStagesModal(stagesModal.student)}
                    className="rounded-lg border border-[#bdc9c6] bg-white px-4 py-2 text-xs font-semibold text-[#00655c]"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-[#dce6e2] bg-white p-3.5 text-center">
                      <p className="text-xs text-[#687371]">نسبة الإنجاز</p>
                      <p className="mt-1 text-lg font-bold text-[#00655c]">
                        {stagesModal.data.summary.progress_percentage}%
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#dce6e2] bg-white p-3.5 text-center">
                      <p className="text-xs text-[#687371]">المراحل المكتملة</p>
                      <p className="mt-1 text-lg font-bold text-[#181d1c]">
                        {(() => {
                          const regularStages = stagesModal.data.courses
                            .flatMap((c) => c.stages)
                            .filter((s) => !s.is_final_stage);
                          const completed = regularStages.filter(
                            (s) => s.status === "completed",
                          ).length;
                          return `${completed} / ${regularStages.length}`;
                        })()}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#dce6e2] bg-white p-3.5 text-center">
                      <p className="text-xs text-[#687371]">الاختبارات المكتملة</p>
                      <p className="mt-1 text-lg font-bold text-[#181d1c]">
                        {stagesModal.data.summary.completed_exams} / {stagesModal.data.summary.total_exams}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#dce6e2] bg-white p-3.5 text-center">
                      <p className="text-xs text-[#687371]">بانتظار المراجعة</p>
                      <p className="mt-1 text-lg font-bold text-[#8f5400]">
                        {stagesModal.data.summary.pending_review_count}
                      </p>
                    </div>
                  </div>

                  {stagesModal.data.courses.length === 0 ? (
                    <div className="rounded-xl border border-[#dce6e2] bg-white p-8 text-center text-sm text-[#687371]">
                      لا توجد برامج مسجلة لهذا الطالب.
                    </div>
                  ) : (
                    stagesModal.data.courses.map((course) => (
                      <div key={course.slug} className="space-y-3 rounded-2xl border border-[#d7e1de] bg-white p-4 sm:p-5">
                        <h3 className="text-base font-bold text-[#181d1c]">{course.title}</h3>
                        <div className="space-y-3">
                          {course.stages.map((stage) => {
                            const stageKey = `${course.slug}-${stage.stage_number}-${stage.stage_id ?? "final"}`;
                            const isStageOpen = Boolean(expandedStages[stageKey]);
                            const stageBadge = stageStatusBadge(stage.status);
                            return (
                              <div
                                key={stageKey}
                                className="overflow-hidden rounded-xl border border-[#e3ebe8] bg-[#fafcfb]"
                              >
                                <button
                                  type="button"
                                  aria-expanded={isStageOpen}
                                  onClick={() =>
                                    setExpandedStages((prev) => ({
                                      ...prev,
                                      [stageKey]: !prev[stageKey],
                                    }))
                                  }
                                  className="flex w-full flex-wrap items-center justify-between gap-2 p-3.5 text-right transition hover:bg-[#f0f5f2]"
                                >
                                  <div className="flex items-center gap-2">
                                    {stage.status === "locked" ? (
                                      <LockKeyhole size={15} className="text-[#66716e]" aria-hidden />
                                    ) : null}
                                    <span className="text-sm font-bold text-[#181d1c]">
                                      {stage.is_final_stage ? stage.title : `${stage.stage_number}. ${stage.title}`}
                                    </span>
                                    <span className="text-xs font-normal text-[#687371]">
                                      ({stage.exams.length} {stage.exams.length === 1 ? "اختبار" : "اختبارات"})
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${stageBadge.className}`}>
                                      {stageBadge.label}
                                    </span>
                                    <ChevronDown
                                      size={16}
                                      aria-hidden
                                      className={`text-[#53605d] transition-transform duration-200 ${
                                        isStageOpen ? "rotate-180" : ""
                                      }`}
                                    />
                                  </div>
                                </button>

                                {isStageOpen ? (
                                  <div className="space-y-2 border-t border-[#e8efec] bg-white p-3">
                                    {stage.exams.length === 0 ? (
                                      <p className="py-1 text-center text-xs text-[#687371]">
                                        لا توجد اختبارات في هذه المرحلة.
                                      </p>
                                    ) : (
                                      [...stage.exams]
                                        .sort((a, b) => examSortOrder(a) - examSortOrder(b))
                                        .map((exam) => {
                                        const eBadge = examStatusBadge(exam.status);
                                        return (
                                          <div
                                            key={`${exam.type}-${exam.quiz_id}`}
                                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#e8efec] bg-[#fafcfb] px-3 py-2 text-xs"
                                          >
                                            <div className="flex flex-wrap items-center gap-2">
                                              <span className="font-semibold text-[#181d1c]">
                                                {examTypeLabel(exam.type)}
                                              </span>
                                              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${eBadge.className}`}>
                                                {eBadge.label}
                                              </span>
                                              {exam.score !== null ? (
                                                <span className="font-bold text-[#00655c]">
                                                  الدرجة: {exam.score}%
                                                </span>
                                              ) : null}
                                            </div>
                                            {exam.attempt_slug ? (
                                              <Link
                                                href={`/organization/corrections/${encodeURIComponent(exam.attempt_slug)}`}
                                                className="inline-flex items-center gap-1 rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] px-2.5 py-1 text-[11px] font-semibold text-[#00655c] hover:bg-[#e4efec]"
                                              >
                                                <Eye size={12} aria-hidden />
                                                <span>عرض التسليم</span>
                                              </Link>
                                            ) : null}
                                          </div>
                                        );
                                      })
                                    )}
                                  </div>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
