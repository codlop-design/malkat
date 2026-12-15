"use client";

import axios from "axios";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Search, UsersRound } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { getTeacherStudentsProgress } from "@/src/features/organization/api/progressClient";
import { getOrganizationTeacher } from "@/src/features/organization/api/teachersClient";
import type { OrganizationTeacher } from "@/src/features/organization/types/teachers";
import type { OrganizationTeacherStudentsProgressResponse } from "@/src/features/organization/types/progress";

type LoadState = { key: string; status: "loading" } | { key: string; status: "success"; teacher: OrganizationTeacher; result: OrganizationTeacherStudentsProgressResponse } | { key: string; status: "error"; message: string; missing?: boolean };

function SubmissionStatus({ status, label }: { status: string | null; label: string | null }) {
  const appearance = status === "accepted"
    ? { icon: "/qualification-approved.svg", text: "مقبول", className: "text-[#0f7b58]" }
    : status === "pending"
      ? { icon: "/qualification-pending.svg", text: "منتظر التصحيح", className: "text-[#8f5400]" }
      : status === "rejected"
        ? { icon: "/qualification-rejected.svg", text: "يعيد", className: "text-[#ba1a1a]" }
        : null;

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium ${appearance?.className ?? "text-[#687371]"}`}>
      {appearance ? <Image src={appearance.icon} width={18} height={18} alt="" aria-hidden /> : null}
      {appearance?.text ?? label ?? "لا يوجد تسليم سابق"}
    </span>
  );
}

function getError(error: unknown) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const body = error.response?.data as { message?: string } | undefined;
    return { message: body?.message ?? (status === 401 ? "انتهت جلسة الدخول. سجّل الدخول مرة أخرى." : status === 403 ? "لا تملك صلاحية عرض طلاب هذا المعلم." : status === 404 ? "لم يتم العثور على المعلم أو بياناته." : "تعذر تحميل بيانات المعلم."), missing: status === 404 };
  }
  return { message: error instanceof Error ? error.message : "تعذر تحميل بيانات المعلم." };
}

export default function OrganizationTeacherProgressPage({ teacherSlug }: { teacherSlug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const activeParam = searchParams.get("is_active");
  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
  const [state, setState] = useState<LoadState>({ key: "", status: "loading" });
  const [retry, setRetry] = useState(0);
  const requestKey = JSON.stringify([teacherSlug, page, search, activeParam, retry]);
  const from = new URLSearchParams();
  if (searchParams.get("fromSearch")) from.set("search", searchParams.get("fromSearch")!);
  if (searchParams.get("fromActive")) from.set("is_active", searchParams.get("fromActive")!);
  if (searchParams.get("fromPage")) from.set("page", searchParams.get("fromPage")!);
  const backHref = `/organization/teachers-progress${from.size ? `?${from.toString()}` : ""}`;

  useEffect(() => {
    const controller = new AbortController();
    void Promise.all([
      getOrganizationTeacher(teacherSlug),
      getTeacherStudentsProgress(teacherSlug, {
        page,
        per_page: 10,
        search,
        ...(activeParam === null ? {} : { is_active: activeParam === "true" }),
      }, controller.signal),
    ]).then(([teacher, result]) => {
      if (!controller.signal.aborted) setState({ key: requestKey, status: "success", teacher, result });
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setState({ key: requestKey, status: "error", ...getError(error) });
    });
    return () => controller.abort();
  }, [teacherSlug, page, search, activeParam, retry, requestKey]);

  const currentState = state.key === requestKey ? state : { key: requestKey, status: "loading" as const };

  const updateQuery = useCallback((updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  }, [pathname, router, searchParams]);

  if (currentState.status === "loading") return <main className="container max-w-[1440px] !px-5 py-8 lg:!px-14 xl:!px-20" dir="rtl" aria-busy="true"><div className="h-32 animate-pulse rounded-xl border border-[#d7e1de] bg-white" /><div className="mt-5 h-20 animate-pulse rounded-xl border border-[#d7e1de] bg-white" /><div className="mt-5 h-72 animate-pulse rounded-xl border border-[#d7e1de] bg-white" /></main>;
  if (currentState.status === "error") return <main className="container max-w-[1440px] !px-5 py-12 lg:!px-14 xl:!px-20" dir="rtl"><Link href={backHref} className="inline-flex items-center gap-2 text-sm text-[#006b62]"><ArrowRight className="size-4" /> العودة لقائمة المعلمين</Link><section className="mt-5 rounded-xl border border-[#d7e1de] bg-white p-8 text-center" role="alert"><h1 className="text-xl font-bold">{currentState.missing ? "تعذر العثور على بيانات المعلم" : "تعذر تحميل قائمة الطلاب"}</h1><p className="mt-2 text-sm text-[#687371]">{currentState.message}</p>{!currentState.missing && <button onClick={() => setRetry((v) => v + 1)} className="mt-5 rounded-lg bg-[#00655c] px-4 py-2 text-sm text-white">إعادة المحاولة</button>}</section></main>;

  const { teacher, result } = currentState;
  const studentListHref = (studentSlug: string) => {
    const params = new URLSearchParams();
    if (search) params.set("fromSearch", search);
    if (activeParam !== null) params.set("fromActive", activeParam);
    params.set("fromPage", String(page));
    return `/organization/teachers-progress/${encodeURIComponent(teacherSlug)}/students/${encodeURIComponent(studentSlug)}?${params.toString()}`;
  };

  return (
    <main className="container !mt-8 max-w-[1440px] !px-5 pb-10 lg:!px-14 xl:!px-20" dir="rtl">
      <nav aria-label="مسار التصفح" className="mb-5"><ol className="inline-flex flex-wrap items-center gap-2 text-sm text-[#53605d]"><li><Link href="/organization/dashboard" className="transition hover:text-[#007c70]">لوحة الجهة</Link></li><li aria-hidden="true" className="text-[#81908c]"><ChevronLeft size={14} /></li><li><Link href={backHref} className="transition hover:text-[#007c70]">متابعة المعلمين وطلابهم</Link></li><li aria-hidden="true" className="text-[#81908c]"><ChevronLeft size={14} /></li><li aria-current="page" className="font-medium text-[#53605d]">{teacher.name}</li></ol></nav>
      <section className="flex flex-col justify-between gap-5 rounded-xl border border-[#d7e1de] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex min-w-0 items-center gap-4"><span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#d9f5f1] font-bold text-[#00655c]">{teacher.name.slice(0, 1)}</span><div className="min-w-0"><p className="text-xs text-[#687371]">متابعة المعلمين وطلابهم</p><div className="mt-1 flex flex-wrap items-center gap-2"><h1 className="break-words text-xl font-bold">{teacher.name}</h1><span className="rounded-full bg-[#d9f5f1] px-2.5 py-1 text-xs font-semibold text-[#006b62]">{result.teacher.students_count} طالب</span><span className="rounded-full bg-[#fff0c2] px-2.5 py-1 text-xs font-semibold text-[#805600]">{teacher.pending_corrections_count} مهام بانتظار التصحيح</span></div><p className="mt-1 text-sm text-[#687371]">{teacher.courses.map((course) => course.title).join("، ") || "لا توجد برامج مسندة"}</p></div></div>
        <div className="rounded-lg bg-[#f3f8f6] p-3 sm:w-[260px]"><div className="flex items-center justify-between gap-3"><p className="text-xs text-[#687371]">متوسط إنجاز الطلاب</p><strong className="text-sm font-semibold text-[#007c70]">{result.teacher.students_progress_percentage}%</strong></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#dfe8e4]" role="progressbar" aria-label="متوسط إنجاز طلاب المعلم" aria-valuemin={0} aria-valuemax={100} aria-valuenow={result.teacher.students_progress_percentage}><div className="h-full rounded-full bg-[#007c70] transition-[width]" style={{ width: `${result.teacher.students_progress_percentage}%` }} /></div></div>
      </section>

      <section className="mt-5 overflow-hidden rounded-xl border border-[#d7e1de] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#dfe7e4] p-4 md:flex-row md:items-center md:justify-between"><h2 className="font-semibold">طلاب المعلم <span className="mr-2 rounded-full bg-[#f0f5f2] px-2 py-0.5 text-xs text-[#687371]">{result.pagination.total}</span></h2><div className="flex flex-col gap-2 sm:flex-row"><form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); updateQuery({ search: String(form.get("search") ?? "").trim() || undefined, page: undefined }); }}><label className="relative min-w-0 flex-1 sm:w-64"><span className="sr-only">ابحث عن طالب</span><Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#687371]" /><input key={search} name="search" defaultValue={search} placeholder="بحث باسم الطالب..." className="min-h-10 w-full rounded-full border border-[#d7e1de] bg-[#f7faf8] pr-9 pl-3 text-sm outline-none focus:border-[#007c70]" /></label><button className="min-h-10 rounded-full border border-[#d7e1de] px-4 text-sm">بحث</button></form><label className="sr-only" htmlFor="student-active-filter">حالة الطالب</label><span className="relative"><select id="student-active-filter" value={activeParam ?? ""} onChange={(event) => updateQuery({ is_active: event.target.value || undefined, page: undefined })} className="min-h-10 appearance-none rounded-full border border-[#d7e1de] bg-[#f7faf8] py-2 pr-4 pl-10 text-sm outline-none focus:border-[#007c70]"><option value="">جميع الطلاب</option><option value="true">النشطون</option><option value="false">الموقوفون</option></select><ChevronDown className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#53605d]" aria-hidden /></span></div></div>

        {result.data.length === 0 ? <div className="p-10 text-center"><UsersRound className="mx-auto size-10 text-[#99aaa5]" aria-hidden /><h3 className="mt-3 font-semibold">{search || activeParam !== null ? "لا توجد نتائج مطابقة" : "لا يوجد طلاب مسندون لهذا المعلم"}</h3><p className="mt-1 text-sm text-[#687371]">{search || activeParam !== null ? "غيّر البحث أو التصفية ثم حاول مرة أخرى." : "ستظهر هنا بيانات الطلاب المرتبطين بهذا المعلم."}</p></div> : <><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-right text-sm"><thead className="bg-[#f3f8f6] text-xs text-[#596461]"><tr><th className="px-4 py-3 font-medium">اسم الطالب</th><th className="px-4 py-3 font-medium">المرحلة الحالية</th><th className="px-4 py-3 font-medium">نسبة الإنجاز</th><th className="px-4 py-3 font-medium">حالة آخر تسليم</th><th className="px-4 py-3 font-medium">إجراء</th></tr></thead><tbody className="divide-y divide-[#e4ebe8]">{result.data.map((student) => <tr key={student.slug} className="hover:bg-[#fafcfb]"><td className="px-4 py-4"><p className="font-semibold">{student.name}</p><p className="mt-1 text-xs text-[#687371]">{student.courses.map((course) => course.title).join("، ") || "لا توجد برامج"}</p></td><td className="px-4 py-4">{student.current_stage ?? "لم يبدأ مرحلة بعد"}</td><td className="px-4 py-4"><div className="flex min-w-36 items-center gap-3"><span className="w-10 text-xs tabular-nums">{student.progress_percentage}%</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e7efec]" role="progressbar" aria-label={`إنجاز ${student.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={student.progress_percentage}><div className="h-full rounded-full bg-[#007c70]" style={{ width: `${student.progress_percentage}%` }} /></div></div></td><td className="px-4 py-4"><SubmissionStatus status={student.last_submission_status} label={student.last_submission_status_label} /></td><td className="px-4 py-4"><Link href={studentListHref(student.slug)} className="inline-flex min-h-10 min-w-[108px] items-center justify-center whitespace-nowrap rounded-lg border border-[#d7e1de] px-3 py-2 text-xs text-[#006b62] hover:bg-[#f0f5f2]">متابعة الطالب</Link></td></tr>)}</tbody></table></div><div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e4ebe8] bg-[#f7faf8] px-4 py-3 text-xs text-[#687371]"><span>عرض {result.pagination.from ?? 0}–{result.pagination.to ?? 0} من {result.pagination.total} طالب</span><div className="flex items-center gap-2"><button disabled={result.pagination.current_page <= 1} onClick={() => updateQuery({ page: String(result.pagination.current_page - 1) })} className="rounded-lg border border-[#d7e1de] bg-white p-2 disabled:opacity-40" aria-label="الصفحة السابقة"><ChevronRight className="size-4" /></button><span>{result.pagination.current_page} / {result.pagination.last_page}</span><button disabled={result.pagination.current_page >= result.pagination.last_page} onClick={() => updateQuery({ page: String(result.pagination.current_page + 1) })} className="rounded-lg border border-[#d7e1de] bg-white p-2 disabled:opacity-40" aria-label="الصفحة التالية"><ChevronLeft className="size-4" /></button></div></div></>}
      </section>
    </main>
  );
}
