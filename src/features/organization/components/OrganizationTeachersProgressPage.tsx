"use client";

import axios from "axios";
import {
  Activity,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Search,
  Users,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { getOrganizationDashboard } from "@/src/features/organization/api/getOrganizationDashboard";
import { getOrganizationTeacherFoundationProgress } from "@/src/features/organization/api/teacherFoundationClient";
import { getOrganizationTeachers } from "@/src/features/organization/api/teachersClient";
import type { OrganizationDashboardSummary } from "@/src/features/organization/types";
import type { OrganizationTeacherFoundationProgress } from "@/src/features/organization/types/teacherFoundation";
import type { OrganizationTeachersListResponse } from "@/src/features/organization/types/teachers";
import OrganizationStatCard from "./OrganizationStatCard";

type Result<T> = { status: "loading" } | { status: "success"; data: T } | { status: "error"; message: string };
type TeacherResult = { key: string; status: "loading" } | { key: string; status: "success"; data: OrganizationTeachersListResponse } | { key: string; status: "error"; message: string };

function errorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) return "انتهت جلسة الدخول. سجّل الدخول مرة أخرى.";
    if (error.response?.status === 403) return "لا تملك صلاحية متابعة بيانات هذه الجهة.";
    if (error.response?.status === 404) return "لم يتم العثور على البيانات المطلوبة.";
    return (error.response?.data as { message?: string } | undefined)?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

function LoadingRows() {
  return <div className="space-y-3 p-5" aria-busy="true" aria-label="جارٍ تحميل المعلمين">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-[#f0f5f2]" />)}</div>;
}

function teacherAvatarColor(name: string) {
  const colors = ["bg-[#d9f5f1] text-[#00655c]", "bg-[#e5e9ff] text-[#444b9b]", "bg-[#ffecd7] text-[#8f5400]", "bg-[#f9e2ef] text-[#8c285a]"];
  const hash = Array.from(name).reduce((value, character) => value + character.charCodeAt(0), 0);
  return colors[hash % colors.length];
}

export default function OrganizationTeachersProgressPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const isActiveParam = searchParams.get("is_active");
  const isActive = isActiveParam === null ? undefined : isActiveParam === "true";
  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
  const [summary, setSummary] = useState<Result<OrganizationDashboardSummary>>({ status: "loading" });
  const [teachers, setTeachers] = useState<TeacherResult>({ key: "", status: "loading" });
  const [foundationMap, setFoundationMap] = useState<Record<string, OrganizationTeacherFoundationProgress>>({});
  const [retry, setRetry] = useState(0);
  const teacherRequestKey = JSON.stringify([page, search, isActive, retry]);

  useEffect(() => {
    let alive = true;
    void getOrganizationDashboard().then((result) => {
      if (alive) setSummary({ status: "success", data: result.data });
    }).catch((error: unknown) => {
      if (alive) setSummary({ status: "error", message: errorMessage(error, "تعذر تحميل إحصائيات الجهة.") });
    });
    return () => { alive = false; };
  }, [retry]);

  useEffect(() => {
    const controller = new AbortController();
    void getOrganizationTeachers({ page, per_page: 10, search, is_active: isActive }, controller.signal)
      .then((data) => {
        setTeachers({ key: teacherRequestKey, status: "success", data });
        const accepted = data.data.filter((t) => t.status === "accepted" && !t.foundation);
        if (accepted.length > 0) {
          void Promise.all(
            accepted.map(async (t) => {
              try {
                const res = await getOrganizationTeacherFoundationProgress(t.slug, controller.signal);
                return [t.slug, res] as const;
              } catch {
                return null;
              }
            }),
          ).then((entries) => {
            if (controller.signal.aborted) return;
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
        if (!controller.signal.aborted) setTeachers({ key: teacherRequestKey, status: "error", message: errorMessage(error, "تعذر تحميل قائمة المعلمين.") });
      });
    return () => controller.abort();
  }, [page, search, isActive, retry, teacherRequestKey]);

  const currentTeachers = teachers.key === teacherRequestKey ? teachers : { key: teacherRequestKey, status: "loading" as const };

  const updateQuery = useCallback((updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value); else next.delete(key);
    }
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  }, [pathname, router, searchParams]);

  const summaryData = summary.status === "success" ? summary.data : null;

  return (
    <div className="min-w-0">
      <nav aria-label="مسار التصفح" className="mb-5"><ol className="inline-flex flex-wrap items-center gap-2 text-sm text-[#53605d]"><li><Link href="/organization/dashboard" className="transition hover:text-[#007c70]">لوحة الجهة</Link></li><li aria-hidden="true" className="text-[#81908c]"><ChevronLeft size={14} /></li><li aria-current="page" className="font-medium text-[#53605d]">متابعة المعلمين وطلابهم</li></ol></nav>
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:flex-row sm:items-center sm:p-7">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">متابعة المعلمين وطلابهم</h1>
          <p className="mt-2 text-sm text-white/85">نظرة عامة على أداء المعلمين وتقدم طلابهم في البرامج المسجلة.</p>
        </div>
        {currentTeachers.status === "success" && <span className="self-start rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs sm:self-auto">{currentTeachers.data.pagination.total} معلمين</span>}
      </section>

      {summary.status === "loading" ? (
        <section className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4" aria-busy="true">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-[92px] animate-pulse rounded-xl border border-[#d7e1de] bg-white" />)}</section>
      ) : summaryData ? (
        <section aria-label="إحصائيات متابعة الجهة" className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <OrganizationStatCard title="إجمالي المعلمين" icon={UsersRound} iconSrc="/organization-teachers.svg" iconBadgeClassName="size-10 rounded-full bg-[#d9f5f1]"><p className="text-2xl font-semibold">{summaryData.teachers_count}</p><p className="mt-1 text-xs text-[#687371]">ضمن الجهة</p></OrganizationStatCard>
          <OrganizationStatCard title="إجمالي الطلاب" icon={Users} iconSrc="/organization-students.svg" iconBadgeClassName="size-10 rounded-full bg-[#d9f5f1]"><p className="text-2xl font-semibold">{summaryData.students_count}</p><p className="mt-1 text-xs text-[#687371]">المسجلون على البرامج</p></OrganizationStatCard>
          <OrganizationStatCard title="متوسط الإنجاز العام" icon={Activity} iconSrc="/organization-progress.svg" iconBadgeClassName="size-10 rounded-full bg-[#d9f5f1]"><p className="text-2xl font-semibold text-[#007c70]">{summaryData.overall_progress_percentage}%</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e7efec]" role="progressbar" aria-label="متوسط الإنجاز العام" aria-valuemin={0} aria-valuemax={100} aria-valuenow={summaryData.overall_progress_percentage}><div className="h-full rounded-full bg-[#007c70]" style={{ width: `${summaryData.overall_progress_percentage}%` }} /></div></OrganizationStatCard>
          <OrganizationStatCard title="تسليمات بانتظار المتابعة" icon={ClipboardCheck} iconSrc="/organization-pending.svg" iconBadgeClassName="size-10 rounded-full bg-[#ffeb9e]"><p className="text-2xl font-semibold text-[#b45309]">{summaryData.pending_corrections_count}</p><p className="mt-1 text-xs text-[#687371]">إجمالي التسليمات لدى الجهة</p></OrganizationStatCard>
        </section>
      ) : (
        <section className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-[#f0d6d1] bg-white p-4" role="alert"><p className="text-sm text-[#8b3830]">{summary.status === "error" ? summary.message : "تعذر تحميل إحصائيات الجهة."}</p><button onClick={() => { setSummary({ status: "loading" }); setRetry((v) => v + 1); }} className="rounded-lg border border-[#d7e1de] px-3 py-2 text-sm">إعادة المحاولة</button></section>
      )}

      <section className="mt-5 overflow-hidden rounded-xl border border-[#d7e1de] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#dfe7e4] p-4 md:flex-row md:items-center md:justify-between">
          <h2 className="font-semibold text-[#181d1c]">قائمة المعلمين{currentTeachers.status === "success" ? <span className="mr-2 rounded-full bg-[#f0f5f2] px-2 py-0.5 text-xs text-[#687371]">{currentTeachers.data.pagination.total}</span> : null}</h2>
          <div className="flex flex-col gap-2 sm:flex-row">
              <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); updateQuery({ search: String(form.get("search") ?? "").trim() || undefined, page: undefined }); }}>
              <label className="relative min-w-0 flex-1 sm:w-64"><span className="sr-only">ابحث باسم المعلم</span><Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#687371]" /><input key={search} name="search" defaultValue={search} placeholder="بحث باسم المعلم..." className="min-h-10 w-full rounded-full border border-[#d7e1de] bg-[#f7faf8] pr-9 pl-3 text-sm outline-none focus:border-[#007c70]" /></label>
              <button className="min-h-10 rounded-full border border-[#d7e1de] px-4 text-sm hover:bg-[#f0f5f2]">بحث</button>
            </form>
            <label className="sr-only" htmlFor="teacher-progress-filter">تصفية المعلمين</label><span className="relative block w-full sm:w-auto"><select id="teacher-progress-filter" value={isActiveParam ?? ""} onChange={(event) => updateQuery({ is_active: event.target.value || undefined, page: undefined })} className="min-h-10 w-full appearance-none rounded-full border border-[#d7e1de] bg-[#f7faf8] py-2 pr-4 pl-10 text-sm outline-none focus:border-[#007c70] sm:w-auto"><option value="">جميع المعلمين</option><option value="true">النشطون</option><option value="false">الموقوفون</option></select><ChevronDown className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#53605d]" aria-hidden /></span>
          </div>
        </div>

        {currentTeachers.status === "loading" ? <LoadingRows /> : currentTeachers.status === "error" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 p-6" role="alert"><p className="text-sm text-[#8b3830]">{currentTeachers.message}</p><button onClick={() => setRetry((v) => v + 1)} className="rounded-lg border border-[#d7e1de] px-4 py-2 text-sm">إعادة المحاولة</button></div>
        ) : currentTeachers.data.data.length === 0 ? (
          <div className="p-10 text-center"><UsersRound className="mx-auto size-10 text-[#99aaa5]" aria-hidden /><h3 className="mt-3 font-semibold">{search || isActiveParam !== null ? "لا توجد نتائج مطابقة" : "لا يوجد معلمون مسجلون"}</h3><p className="mt-1 text-sm text-[#687371]">{search || isActiveParam !== null ? "غيّر البحث أو التصفية ثم حاول مرة أخرى." : "ستظهر بيانات المعلمين هنا بعد تسجيلهم في الجهة."}</p></div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-right text-sm">
                <thead className="bg-[#f3f8f6] text-xs text-[#596461]"><tr><th className="px-4 py-3 font-medium">اسم المعلم</th><th className="px-4 py-3 text-center font-medium">عدد الطلاب</th><th className="px-4 py-3 text-center font-medium">مهام بانتظار التصحيح</th><th className="px-4 py-3 text-center font-medium">نسبة إنجاز الطلاب</th><th className="px-4 py-3 font-medium">التفاصيل</th></tr></thead>
                <tbody className="divide-y divide-[#e4ebe8]">
                  {currentTeachers.data.data.map((teacher) => {
                    const foundation = teacher.foundation ?? foundationMap[teacher.slug];
                    const isFullyQualified = teacher.status === "accepted" && Boolean(foundation?.is_fully_activated);
                    return (
                      <tr key={teacher.slug} className="hover:bg-[#fafcfb]"><td className="px-4 py-4"><div className="flex items-center gap-3"><span className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${teacherAvatarColor(teacher.name)}`} aria-hidden>{teacher.name.trim().slice(0, 1)}</span><div className="min-w-0"><p className="font-semibold text-[#181d1c]">{teacher.name}</p><p className="mt-1 truncate text-xs text-[#687371]">{teacher.courses.map((course) => course.title).join("، ")}</p></div></div></td><td className="px-4 py-4 text-center">{teacher.students_count} طالب</td><td className="px-4 py-4 text-center"><span className={`inline-flex whitespace-nowrap rounded-full px-4 py-1 text-xs font-medium ${teacher.pending_corrections_count > 0 ? "bg-[#fde68a] text-[#78350f]" : "bg-[#dcfce7] text-[#166534]"}`}>{teacher.pending_corrections_count > 0 ? `${teacher.pending_corrections_count} ${teacher.pending_corrections_count === 1 ? "مهمة" : "مهام"}` : "لا توجد مهام"}</span></td><td className="px-4 py-4"><div className="flex min-w-36 items-center gap-3"><span className="w-10 text-xs tabular-nums">{teacher.students_progress_percentage}%</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-[#eef1f0]" role="progressbar" aria-label={`إنجاز طلاب ${teacher.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={teacher.students_progress_percentage}><div className="h-full rounded-full bg-[#0d7a78]" style={{ width: `${teacher.students_progress_percentage}%` }} /></div></div></td><td className="px-4 py-4">{isFullyQualified ? <Link href={`/organization/teachers-progress/${encodeURIComponent(teacher.slug)}?${new URLSearchParams({ ...(search ? { fromSearch: search } : {}), ...(isActiveParam !== null ? { fromActive: isActiveParam } : {}), fromPage: String(page) }).toString()}`} className="inline-flex items-center gap-2 rounded-lg border border-[#d7e1de] px-3 py-2 text-xs font-medium text-[#006b62] hover:bg-[#f0f5f2]">عرض الطلاب <Image src="/organization-students-arrow.svg" width={5} height={7} alt="" aria-hidden /></Link> : <Link href={`/organization/teacher-qualifications/${encodeURIComponent(teacher.slug)}`} className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100">متابعة التأهيل</Link>}</td></tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e4ebe8] bg-[#f7faf8] px-4 py-3 text-xs text-[#687371]"><span>عرض {currentTeachers.data.pagination.from ?? 0}–{currentTeachers.data.pagination.to ?? 0} من {currentTeachers.data.pagination.total} معلم</span><div className="flex items-center gap-2"><button disabled={currentTeachers.data.pagination.current_page <= 1} onClick={() => updateQuery({ page: String(currentTeachers.data.pagination.current_page - 1) })} className="rounded-lg border border-[#d7e1de] bg-white p-2 disabled:opacity-40" aria-label="الصفحة السابقة"><ChevronRight className="size-4" /></button><span>{currentTeachers.data.pagination.current_page} / {currentTeachers.data.pagination.last_page}</span><button disabled={currentTeachers.data.pagination.current_page >= currentTeachers.data.pagination.last_page} onClick={() => updateQuery({ page: String(currentTeachers.data.pagination.current_page + 1) })} className="rounded-lg border border-[#d7e1de] bg-white p-2 disabled:opacity-40" aria-label="الصفحة التالية"><ChevronLeft className="size-4" /></button></div></div>
          </>
        )}
      </section>
    </div>
  );
}
