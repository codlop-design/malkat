"use client";

import {
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Hourglass,
  RotateCcw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { getOrganizationStudents, getOrganizationStudentError } from "@/src/features/organization/api/organizationStudentsClient";
import { getOrganizationTeachers } from "@/src/features/organization/api/teachersClient";
import type { OrganizationStudentProgress, OrganizationStudentsListResponse } from "@/src/features/organization/types/progress";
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
          <div key={index} className="grid h-[64px] grid-cols-5 items-center gap-4 px-4">
            {Array.from({ length: 5 }, (_, cell) => <div key={cell} className="h-3 animate-pulse rounded-full bg-[#edf2f0]" />)}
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

function StudentProgressRow({ student, organizationName }: { student: OrganizationStudentProgress; organizationName: string }) {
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

      <section className="overflow-hidden rounded-2xl border border-[#bdc9c6] bg-white" aria-label="متابعة تقدم الطلاب" aria-busy={currentStudents.status === "loading"}>
        <div className="grid grid-cols-1 gap-3 border-b border-[#bdc9c6] p-4 sm:grid-cols-2">
          <form onSubmit={submitSearch} className="relative min-w-0">
            <label htmlFor="students-progress-search" className="sr-only">بحث باسم الطالب</label>
            <Search size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#64716e]" aria-hidden />
            <input key={search} id="students-progress-search" name="search" defaultValue={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="بحث باسم الطالب..." className={`${inputClass} pr-10`} />
          </form>

          <div className="relative">
            <label htmlFor="students-progress-teacher" className="sr-only">فلترة حسب المعلم</label>
            <select id="students-progress-teacher" value={teacherSlug} disabled={teachers.status !== "success"} onChange={(event) => updateQuery({ teacher_slug: event.target.value || undefined, page: undefined })} className={`${inputClass} appearance-none pl-12`}>
              <option value="">كل المعلمين</option>
              {teachers.status === "success" ? teachers.teachers.map((teacher) => <option key={teacher.slug} value={teacher.slug}>{teacher.name}{!teacher.is_active ? " — موقوف" : ""}</option>) : null}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#181d1c]" aria-hidden />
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
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((student) => <StudentProgressRow key={student.slug} student={student} organizationName={organizationName} />)}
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
    </div>
  );
}
