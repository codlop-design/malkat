"use client";

import { AlertCircle, ChevronDown, ChevronLeft, ChevronRight, ClipboardCheck, Clock, Eye, LockKeyhole, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import BookLoader from "@/src/components/BookLoader";
import SearchableSelect from "@/src/components/SearchableSelect";
import { getOrganizationCourses, getOrganizationTeachers } from "@/src/features/organization/api/teachersClient";
import { getOrganizationStudents } from "@/src/features/organization/api/organizationStudentsClient";
import { getOrganizationCorrectionError, getOrganizationCorrections } from "@/src/features/organization/api/progressClient";
import {
  getOrganizationSettings,
  getOrganizationSettingsError,
  updateOrganizationSettings,
} from "@/src/features/organization/api/settingsClient";
import type { OrganizationCourse, OrganizationTeacher } from "@/src/features/organization/types/teachers";
import type { OrganizationStudentProgress, OrganizationStudentCorrectionsResponse } from "@/src/features/organization/types/progress";
import { formatTeacherDateTime } from "@/src/features/teacher/components/correctionLabels";

const PAGE_SIZE = 15;
const inputClass = "h-12 w-full rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] px-3 text-right text-sm text-[#181d1c] outline-none transition focus:border-[#00655c] focus:ring-2 focus:ring-[#00655c]/15 disabled:cursor-not-allowed disabled:opacity-60";

type LoadState =
  | { status: "loading" }
  | { status: "success"; data: OrganizationStudentCorrectionsResponse; key: string }
  | { status: "error"; message: string; code?: number; key: string };

type LookupsState =
  | { status: "loading" }
  | { status: "success"; teachers: OrganizationTeacher[]; courses: OrganizationCourse[]; key: string }
  | { status: "error"; message: string; key: string };

type StudentLookupsState = { key: string; status: "loading" } | { key: string; status: "success"; students: OrganizationStudentProgress[] } | { key: string; status: "error"; message: string };

function currentFilters(params: URLSearchParams) {
  const rawPage = Number(params.get("page") || 1);
  const rawStatus = params.get("status");
  return {
    teacher_slug: params.get("teacher_slug") || "",
    student_slug: params.get("student_slug") || "",
    course_slug: params.get("course_slug") || "",
    status: rawStatus === "pending" || rawStatus === "passed" || rawStatus === "failed" ? rawStatus : "",
    page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
  };
}

async function loadAllTeachers(signal: AbortSignal) {
  const first = await getOrganizationTeachers({ page: 1, per_page: 100 }, signal);
  if (!first.success || !Array.isArray(first.data)) throw new Error(first.message || "تعذر تحميل المعلمين.");
  const remaining = await Promise.all(Array.from({ length: Math.max(0, first.pagination.last_page - 1) }, (_, i) => getOrganizationTeachers({ page: i + 2, per_page: 100 }, signal)));
  return [...first.data, ...remaining.flatMap((page) => page.success ? page.data : [])];
}

async function loadAllStudents(teacherSlug: string, signal: AbortSignal) {
  const first = await getOrganizationStudents({ page: 1, per_page: 100, ...(teacherSlug ? { teacher_slug: teacherSlug } : {}) }, signal);
  if (!first.success || !Array.isArray(first.data)) throw new Error(first.message || "تعذر تحميل الطلاب.");
  const remaining = await Promise.all(Array.from({ length: Math.max(0, first.pagination.last_page - 1) }, (_, i) => getOrganizationStudents({ page: i + 2, per_page: 100, ...(teacherSlug ? { teacher_slug: teacherSlug } : {}) }, signal)));
  return [...first.data, ...remaining.flatMap((page) => page.success ? page.data : [])];
}

function statusColor(status: string) {
  if (status === "passed") return "bg-[#d3f7e9] text-[#006b4f]";
  if (status === "pending") return "bg-[#ffe8c2] text-[#522e00]";
  return "bg-[#fde8e6] text-[#a23e36]";
}

export default function OrganizationCorrectionsPage({ organizationName }: { organizationName: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const filters = useMemo(() => currentFilters(new URLSearchParams(queryString)), [queryString]);
  const [list, setList] = useState<LoadState>({ status: "loading" });
  const [pendingCount, setPendingCount] = useState<number | null | "error">(null);
  const [studentLookups, setStudentLookups] = useState<StudentLookupsState>({ key: "", status: "loading" });
  const [lookups, setLookups] = useState<LookupsState>({ status: "loading" });
  const [retry, setRetry] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [hoursInput, setHoursInput] = useState("48");
  const [settingsError, setSettingsError] = useState("");
  const listKey = `${filters.teacher_slug}|${filters.student_slug}|${filters.course_slug}|${filters.status}|${filters.page}|${retry}`;
  const lookupKey = String(retry);
  const studentLookupKey = `${filters.teacher_slug}|${retry}`;

  useEffect(() => {
    const controller = new AbortController();
    void getOrganizationCorrections({
      page: filters.page,
      per_page: PAGE_SIZE,
      teacher_slug: filters.teacher_slug || undefined,
      student_slug: filters.student_slug || undefined,
      course_slug: filters.course_slug || undefined,
      status: filters.status ? filters.status as "pending" | "passed" | "failed" : undefined,
    }, controller.signal).then((data) => {
      if (!controller.signal.aborted) setList({ status: "success", data, key: listKey });
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      const parsed = getOrganizationCorrectionError(error, "تعذر تحميل قائمة التسليمات.");
      setList({ status: "error", message: parsed.message, code: parsed.status, key: listKey });
    });
    return () => controller.abort();
  }, [filters.course_slug, filters.page, filters.status, filters.student_slug, filters.teacher_slug, listKey, retry]);

  useEffect(() => {
    const controller = new AbortController();
    void getOrganizationCorrections({ page: 1, per_page: 1, status: "pending" }, controller.signal)
      .then((data) => { if (!controller.signal.aborted) setPendingCount(data.pagination.total); })
      .catch(() => { if (!controller.signal.aborted) setPendingCount("error"); });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.all([loadAllTeachers(controller.signal), getOrganizationCourses()])
      .then(([teachers, courseResponse]) => {
        if (controller.signal.aborted) return;
        if (!courseResponse.success || !Array.isArray(courseResponse.data)) throw new Error(courseResponse.message || "تعذر تحميل البرامج.");
        setLookups({ status: "success", teachers, courses: courseResponse.data, key: lookupKey });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setLookups({ status: "error", message: error instanceof Error ? error.message : "تعذر تحميل فلاتر الجهة.", key: lookupKey });
      });
    return () => controller.abort();
  }, [lookupKey, retry]);

  useEffect(() => {
    const controller = new AbortController();
    void loadAllStudents(filters.teacher_slug, controller.signal)
      .then((students) => { if (!controller.signal.aborted) setStudentLookups({ key: studentLookupKey, status: "success", students }); })
      .catch((error: unknown) => { if (!controller.signal.aborted) setStudentLookups({ key: studentLookupKey, status: "error", message: error instanceof Error ? error.message : "تعذر تحميل الطلاب." }); });
    return () => controller.abort();
  }, [filters.teacher_slug, retry, studentLookupKey]);

  const updateFilters = useCallback((patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(queryString);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("page");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, queryString, router]);

  const clearFilters = () => router.replace(pathname, { scroll: false });

  async function openLateSettingsModal() {
    setSettingsOpen(true);
    setSettingsLoading(true);
    setSettingsError("");
    try {
      const settings = await getOrganizationSettings();
      setHoursInput(String(settings.late_submission_hours));
    } catch (error) {
      setSettingsError(
        getOrganizationSettingsError(error, "تعذر تحميل إعدادات الجهة."),
      );
    } finally {
      setSettingsLoading(false);
    }
  }

  async function saveLateSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (settingsSaving || settingsLoading) return;
    const parsed = Number(hoursInput.trim());
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 720) {
      setSettingsError("يرجى إدخال عدد ساعات صحيح بين 1 و 720.");
      return;
    }

    setSettingsSaving(true);
    setSettingsError("");
    try {
      const res = await updateOrganizationSettings(parsed);
      setHoursInput(String(res.data.late_submission_hours));
      toast.success(res.message);
      setSettingsOpen(false);
    } catch (error) {
      setSettingsError(
        getOrganizationSettingsError(error, "تعذر تحديث إعدادات الجهة."),
      );
    } finally {
      setSettingsSaving(false);
    }
  }
  const currentList: LoadState = "key" in list && list.key === listKey ? list : { status: "loading" };
  const currentLookups: LookupsState = "key" in lookups && lookups.key === lookupKey ? lookups : { status: "loading" };
  const currentStudents: StudentLookupsState = studentLookups.key === studentLookupKey ? studentLookups : { key: studentLookupKey, status: "loading" };
  const rows = currentList.status === "success" ? currentList.data.data : [];
  const pagination = currentList.status === "success" ? currentList.data.pagination : null;

  return (
    <div className="min-w-0">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7" aria-labelledby="organization-corrections-title">
        <div className="flex flex-col gap-1.5">
          <h1 id="organization-corrections-title" className="text-2xl font-bold leading-tight text-white sm:text-3xl">التسليمات</h1>
          <p className="text-sm text-white/85">تظهر التسليمات المنتظرة للمراجعة أولًا.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {pendingCount === null ? <span className="h-8 w-36 animate-pulse rounded-full bg-white/20" aria-label="جارٍ تحميل عدد التسليمات" /> : pendingCount === "error" ? <span className="rounded-full bg-white/15 px-4 py-1.5 text-sm text-white/90">تعذر تحميل عدد التسليمات</span> : <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#0F4C46]">{pendingCount} بانتظار التصحيح</span>}
          <button
            type="button"
            onClick={() => void openLateSettingsModal()}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/25"
          >
            <Clock className="size-4" aria-hidden />
            <span>إعداد مدة التأخير</span>
          </button>
        </div>
      </header>

      <section className="overflow-hidden rounded-2xl border border-[#bdc9c6] bg-white" aria-label="قائمة تسليمات الطلاب" aria-busy={list.status === "loading"}>
        <div className="grid grid-cols-1 gap-3 border-b border-[#bdc9c6] p-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="min-w-0 text-sm font-medium text-[#3e4947]">
            <span className="mb-2 block">المعلم</span>
            <SearchableSelect
              ariaLabel="المعلم"
              value={filters.teacher_slug}
              disabled={currentLookups.status !== "success"}
              allLabel="جميع المعلمين والجهة"
              searchPlaceholder="ابحث عن معلم..."
              options={
                currentLookups.status === "success"
                  ? currentLookups.teachers.map((teacher) => ({
                      value: teacher.slug,
                      label: teacher.name,
                    }))
                  : []
              }
              onChange={(next) =>
                updateFilters({
                  teacher_slug: next || undefined,
                  student_slug: undefined,
                })
              }
            />
          </div>
          <div className="min-w-0 text-sm font-medium text-[#3e4947]">
            <span className="mb-2 block">الطالب</span>
            <SearchableSelect
              ariaLabel="الطالب"
              value={filters.student_slug}
              disabled={currentStudents.status !== "success"}
              allLabel="جميع الطلاب"
              searchPlaceholder="ابحث عن طالب..."
              options={
                currentStudents.status === "success"
                  ? currentStudents.students.map((student) => ({
                      value: student.slug,
                      label: student.name,
                    }))
                  : []
              }
              onChange={(next) =>
                updateFilters({ student_slug: next || undefined })
              }
            />
          </div>
          <label className="min-w-0 text-sm font-medium text-[#3e4947]">البرنامج
            <span className="relative mt-2 block"><select className={`${inputClass} appearance-none pl-10`} value={filters.course_slug} disabled={currentLookups.status !== "success"} onChange={(event) => updateFilters({ course_slug: event.target.value || undefined })}>
              <option value="">جميع البرامج</option>
              {currentLookups.status === "success" ? currentLookups.courses.map((course) => <option key={course.slug} value={course.slug}>{course.title}</option>) : null}
            </select><ChevronDown className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#53605d]" aria-hidden /></span>
          </label>
          <label className="min-w-0 text-sm font-medium text-[#3e4947]">الحالة
            <span className="relative mt-2 block"><select className={`${inputClass} appearance-none pl-10`} value={filters.status} onChange={(event) => updateFilters({ status: event.target.value || undefined })}>
              <option value="">كل الحالات</option>
              <option value="pending">بانتظار التصحيح</option>
              <option value="passed">ناجح</option>
              <option value="failed">غير ناجح</option>
            </select><ChevronDown className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#53605d]" aria-hidden /></span>
          </label>
          {currentLookups.status === "error" ? <p className="text-xs text-[#a23e36] sm:col-span-2 xl:col-span-4" role="alert">تعذر تحميل خيارات المعلمين والبرامج: {currentLookups.message}</p> : null}
          {currentStudents.status === "error" ? <p className="text-xs text-[#a23e36] sm:col-span-2 xl:col-span-4" role="alert">تعذر تحميل الطلاب للفلترة: {currentStudents.message}</p> : null}
        </div>

        {currentList.status === "loading" ? <div className="flex min-h-64 items-center justify-center"><BookLoader label="جارٍ تحميل التسليمات" /></div> : currentList.status === "error" ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3 px-5 text-center" role="alert">
            {currentList.code === 403 ? <LockKeyhole className="size-9 text-[#a23e36]" aria-hidden /> : <AlertCircle className="size-9 text-[#a23e36]" aria-hidden />}
            <p className="max-w-lg text-sm leading-6 text-[#8b3830]">{currentList.message}</p>
            {currentList.code === 401 ? <Link href="/login?redirect=%2Forganization%2Fcorrections" className="rounded-lg bg-[#00655c] px-4 py-2 text-sm font-semibold text-white">تسجيل الدخول</Link> : currentList.code === 403 ? null : <button type="button" onClick={() => setRetry((value) => value + 1)} className="rounded-lg border border-[#bdc9c6] px-4 py-2 text-sm font-semibold text-[#00655c]">إعادة المحاولة</button>}
          </div>
        ) : rows.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 py-12 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-[#e6f2f0] text-[#00655c]"><ClipboardCheck size={24} aria-hidden /></span>
            <h2 className="mt-4 font-semibold text-[#181d1c]">{filters.teacher_slug || filters.student_slug || filters.course_slug || filters.status ? "لا توجد نتائج مطابقة للفلاتر" : "لا توجد تسليمات متاحة للتصحيح"}</h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-[#687371]">ستظهر هنا تسليمات الطلاب التي تحتاج إلى مراجعة.</p>
            {filters.teacher_slug || filters.student_slug || filters.course_slug || filters.status ? <button type="button" onClick={clearFilters} className="mt-4 rounded-lg border border-[#bdc9c6] px-4 py-2 text-sm font-medium text-[#00655c] hover:bg-[#f0f5f2]">مسح الفلاتر</button> : null}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1040px] border-collapse text-right">
                <thead className="bg-[#f0f5f2] text-sm font-semibold text-[#3e4947]">
                  <tr>{["الطالب والمعلم","المرحلة والعنصر","نوع التسليم","وقت التسليم","الحالة","الإجراء"].map((column) => <th key={column} scope="col" className="whitespace-nowrap border-b border-[#bdc9c6] px-4 py-3">{column}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-[#e4ebe8] text-sm">
                  {rows.map((item) => <tr key={item.slug} className="transition hover:bg-[#fafcfb]">
                    <td className="max-w-[250px] px-4 py-4"><p className="font-semibold text-[#181d1c]">{item.student?.name ?? "طالب غير محدد"}</p><p className="mt-1 text-xs text-[#687371]">المعلم: {item.teacher?.name ?? organizationName}</p></td>
                    <td className="max-w-[320px] px-4 py-4"><p className="font-semibold text-[#181d1c]">{item.exam_title}</p><p className="mt-1 text-xs text-[#687371]">{item.stage?.title ?? "مرحلة غير محددة"} • {item.course?.title ?? "برنامج غير محدد"}</p></td>
                    <td className="px-4 py-4 text-sm text-[#3e4947]">اختبار مرحلة</td>
                    <td className="px-4 py-4 text-sm text-[#3e4947]">{formatTeacherDateTime(item.submitted_at) ?? "—"}</td>
                    <td className="px-4 py-4"><span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusColor(item.status)}`}>{item.status_label}</span></td>
                    <td className="px-4 py-4 text-right"><Link href={`/organization/corrections/${encodeURIComponent(item.slug)}${queryString ? `?${queryString}` : ""}`} className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold ${item.needs_review ? "bg-[#00655c] text-white hover:bg-[#00574f]" : "border border-[#00655c] bg-white text-[#00655c] hover:bg-[#f0f5f2]"}`}><Eye size={16} aria-hidden />{item.needs_review ? "مراجعة" : "عرض"}</Link></td>
                  </tr>)}
                </tbody>
              </table>
            </div>
            {pagination ? <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#bdc9c6] bg-[#fafcfb] px-4 py-3 text-xs text-[#687371]">
              <span>عرض {pagination.from ?? 0}–{pagination.to ?? 0} من {pagination.total} تسليم</span>
              <nav aria-label="صفحات التسليمات" className="flex items-center gap-2">
                <button type="button" disabled={pagination.current_page <= 1} onClick={() => { const next = new URLSearchParams(queryString); next.set("page", String(pagination.current_page - 1)); router.replace(`${pathname}?${next.toString()}`, { scroll: false }); }} className="flex size-9 items-center justify-center rounded-lg border border-[#d7e1de] bg-white disabled:opacity-40" aria-label="الصفحة السابقة"><ChevronRight size={16} aria-hidden /></button>
                <span aria-live="polite">{pagination.current_page} / {pagination.last_page}</span>
                <button type="button" disabled={pagination.current_page >= pagination.last_page} onClick={() => { const next = new URLSearchParams(queryString); next.set("page", String(pagination.current_page + 1)); router.replace(`${pathname}?${next.toString()}`, { scroll: false }); }} className="flex size-9 items-center justify-center rounded-lg border border-[#d7e1de] bg-white disabled:opacity-40" aria-label="الصفحة التالية"><ChevronLeft size={16} aria-hidden /></button>
              </nav>
            </footer> : null}
          </>
        )}
      </section>

      {settingsOpen ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !settingsSaving) {
              setSettingsOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="late-submission-settings-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#d7e1de] bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-[#e5ebe9] px-5 py-4">
              <div className="flex items-center gap-2">
                <Clock className="size-5 text-[#00655c]" aria-hidden />
                <h2
                  id="late-submission-settings-title"
                  className="text-base font-bold text-[#181d1c]"
                >
                  إعداد أقصى مدة للتسليم المتأخر
                </h2>
              </div>
              <button
                type="button"
                disabled={settingsSaving}
                onClick={() => setSettingsOpen(false)}
                aria-label="إغلاق"
                className="rounded-full p-1.5 text-[#53605d] hover:bg-[#f0f5f2] disabled:opacity-50"
              >
                <X className="size-4" aria-hidden />
              </button>
            </header>

            <form onSubmit={(event) => void saveLateSettings(event)} className="space-y-4 p-5">
              {settingsLoading ? (
                <div className="flex min-h-28 items-center justify-center">
                  <BookLoader label="جارٍ تحميل الإعدادات" />
                </div>
              ) : (
                <>
                  <p className="text-xs leading-6 text-[#53625d]">
                    يتم احتساب التسليمات المتأخرة عند المعلمين بناءً على هذه المدة (بالساعات).
                  </p>

                  {settingsError ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                    >
                      {settingsError}
                    </div>
                  ) : null}

                  <label className="block text-sm font-semibold text-[#181d1c]">
                    أقصى مدة (بالساعات) <span className="text-rose-600">*</span>
                    <input
                      type="number"
                      min={1}
                      max={720}
                      step={1}
                      dir="ltr"
                      value={hoursInput}
                      disabled={settingsSaving}
                      onChange={(event) => {
                        setHoursInput(event.target.value);
                        if (settingsError) setSettingsError("");
                      }}
                      className={`${inputClass} mt-2 text-left`}
                      placeholder="48"
                    />
                    <span className="mt-1.5 block text-xs font-normal text-[#687371]">
                      القيمة المسموحة: من 1 إلى 720 ساعة.
                    </span>
                  </label>
                </>
              )}

              <footer className="flex justify-end gap-2 border-t border-[#e5ebe9] pt-4">
                <button
                  type="button"
                  disabled={settingsSaving}
                  onClick={() => setSettingsOpen(false)}
                  className="rounded-xl border border-[#d4dfdc] px-4 py-2 text-sm font-semibold hover:bg-[#f4f8f7] disabled:opacity-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={settingsLoading || settingsSaving}
                  className="inline-flex min-w-28 items-center justify-center gap-2 rounded-xl bg-[#00655c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00574f] disabled:opacity-60"
                >
                  {settingsSaving ? "جارٍ الحفظ…" : "حفظ الإعداد"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
}
