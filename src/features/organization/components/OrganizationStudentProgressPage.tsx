"use client";

import axios from "axios";
import { ArrowRight, BookOpenCheck, CalendarDays, Check, CircleAlert, ClipboardCheck, Clock3, Mail, Phone, Star, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { getOrganizationStudentProgress } from "@/src/features/organization/api/progressClient";
import type { OrganizationStudentProgress } from "@/src/features/organization/types/progress";
import OrganizationStatCard from "./OrganizationStatCard";

type LoadState =
  | { key: string; status: "loading" }
  | { key: string; status: "success"; student: OrganizationStudentProgress }
  | { key: string; status: "error"; message: string; forbidden?: boolean; missing?: boolean };

function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const message = (error.response?.data as { message?: string } | undefined)?.message;
    return { message: message ?? (status === 401 ? "انتهت جلسة الدخول. سجّل الدخول مرة أخرى." : status === 403 ? "لا تملك صلاحية عرض تقدم هذا الطالب." : status === 404 ? "لم يتم العثور على الطالب أو المعلم المطلوب." : "تعذر تحميل بيانات تقدم الطالب."), forbidden: status === 403, missing: status === 404 };
  }
  return { message: error instanceof Error ? error.message : "تعذر تحميل بيانات تقدم الطالب." };
}

function dateLabel(value: string | null | undefined) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("ar", { dateStyle: "medium", timeStyle: "short" }).format(parsed);
}

function backHref(teacherSlug: string, returnParams: { fromSearch?: string; fromActive?: string; fromPage?: string }) {
  const params = new URLSearchParams();
  if (returnParams.fromSearch) params.set("search", returnParams.fromSearch);
  if (returnParams.fromActive !== undefined) params.set("is_active", returnParams.fromActive);
  if (returnParams.fromPage) params.set("page", returnParams.fromPage);
  return `/organization/teachers-progress/${encodeURIComponent(teacherSlug)}${params.size ? `?${params.toString()}` : ""}`;
}

function statusClass(status: string) {
  if (status === "completed" || status === "accepted" || status === "passed") return "bg-[#d9f7e7] text-[#147346]";
  if (status === "pending") return "bg-[#fff0bf] text-[#8a5a00]";
  if (status === "rejected" || status === "failed") return "bg-[#fde8e6] text-[#a23e36]";
  if (status === "in_progress") return "bg-[#d9f5f1] text-[#00655c]";
  return "bg-[#f0f5f2] text-[#687371]";
}

export default function OrganizationStudentProgressPage({ teacherSlug, studentSlug, returnParams }: { teacherSlug: string; studentSlug: string; returnParams: { fromSearch?: string; fromActive?: string; fromPage?: string } }) {
  const [state, setState] = useState<LoadState>({ key: "", status: "loading" });
  const [retry, setRetry] = useState(0);
  const requestKey = JSON.stringify([teacherSlug, studentSlug, retry]);

  useEffect(() => {
    const controller = new AbortController();
    void getOrganizationStudentProgress(studentSlug, controller.signal).then((response) => {
      if (controller.signal.aborted) return;
      const student = response.data;
      if (!student.teacher || student.teacher.slug !== teacherSlug) {
        setState({ key: requestKey, status: "error", message: "هذا الطالب غير مرتبط بالمعلم المحدد ضمن بيانات الجهة.", missing: true });
        return;
      }
      setState({ key: requestKey, status: "success", student });
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setState({ key: requestKey, status: "error", ...errorMessage(error) });
    });
    return () => controller.abort();
  }, [teacherSlug, studentSlug, retry, requestKey]);

  const back = backHref(teacherSlug, returnParams);
  const currentState = state.key === requestKey ? state : { key: requestKey, status: "loading" as const };
  if (currentState.status === "loading") return <main className="container max-w-[1440px] !px-5 py-8 lg:!px-14 xl:!px-20" dir="rtl" aria-busy="true"><div className="h-28 animate-pulse rounded-xl border border-[#d7e1de] bg-white" /><div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3"><div className="h-24 animate-pulse rounded-xl border border-[#d7e1de] bg-white" /><div className="h-24 animate-pulse rounded-xl border border-[#d7e1de] bg-white" /><div className="h-24 animate-pulse rounded-xl border border-[#d7e1de] bg-white" /></div><div className="mt-5 h-64 animate-pulse rounded-xl border border-[#d7e1de] bg-white" /></main>;
  if (currentState.status === "error") return <main className="container max-w-[1440px] !px-5 py-12 lg:!px-14 xl:!px-20" dir="rtl"><Link href={back} className="inline-flex items-center gap-2 text-sm text-[#006b62]"><ArrowRight className="size-4" /> العودة إلى طلاب المعلم</Link><section className="mt-5 rounded-xl border border-[#d7e1de] bg-white p-8 text-center" role="alert"><CircleAlert className="mx-auto size-9 text-[#ad4d43]" aria-hidden /><h1 className="mt-3 text-xl font-bold">{currentState.forbidden ? "لا يمكن الوصول إلى بيانات الطالب" : currentState.missing ? "لم يتم العثور على الطالب" : "تعذر تحميل تقدم الطالب"}</h1><p className="mt-2 text-sm text-[#687371]">{currentState.message}</p>{!currentState.forbidden && !currentState.missing ? <button onClick={() => setRetry((v) => v + 1)} className="mt-5 rounded-lg bg-[#00655c] px-4 py-2 text-sm text-white">إعادة المحاولة</button> : null}</section></main>;

  const { student } = currentState;
  const teacherName = student.teacher?.name ?? "المعلم";
  const courses = student.courses ?? [];
  const recentSubmissions = student.recent_submissions ?? [];
  const completedStages = student.completed_stages ?? courses.reduce((sum, course) => sum + (course.completed_stages ?? 0), 0);
  const totalStages = student.total_stages ?? courses.reduce((sum, course) => sum + (course.total_stages ?? 0), 0);
  const overallPercentage = student.progress_percentage ?? 0;

  return (
    <main className="container !mt-8 max-w-[1440px] !px-5 pb-10 lg:!px-14 xl:!px-20" dir="rtl">
      <nav aria-label="مسار التصفح" className="mb-5"><ol className="inline-flex flex-wrap items-center gap-2 text-sm text-[#53605d]"><li><Link href="/organization/dashboard" className="transition hover:text-[#007c70]">لوحة الجهة</Link></li><li aria-hidden="true" className="text-[#81908c]">‹</li><li><Link href="/organization/teachers-progress" className="transition hover:text-[#007c70]">متابعة المعلمين وطلابهم</Link></li><li aria-hidden="true" className="text-[#81908c]">‹</li><li><Link href={back} className="transition hover:text-[#007c70]">{teacherName}</Link></li><li aria-hidden="true" className="text-[#81908c]">‹</li><li aria-current="page" className="font-medium text-[#53605d]">{student.name}</li></ol></nav>
      <div className="mb-4 flex justify-end"><Link href={back} className="inline-flex items-center gap-2 rounded-lg border border-[#d7e1de] bg-white px-4 py-2 text-sm font-medium text-[#006b62] hover:bg-[#f3f8f6]"><ArrowRight className="size-4" />العودة إلى طلاب المعلم</Link></div>

      <section className="flex flex-col justify-between gap-5 rounded-xl border border-[#d7e1de] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex min-w-0 items-center gap-4"><span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#d9f5f1] text-[#00655c]"><UserRound size={23} aria-hidden /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h1 className="break-words text-xl font-bold">{student.name}</h1><span className={`rounded-full px-3 py-1 text-xs ${student.is_active ? "bg-[#d9f7e7] text-[#147346]" : "bg-[#f0f5f2] text-[#687371]"}`}>{student.status_label ?? (student.is_active ? "نشط" : "غير نشط")}</span></div><p className="mt-1 text-sm text-[#687371]">{courses[0]?.title ?? "—"} · المعلم: {teacherName}</p><div className="mt-2 flex flex-wrap gap-3 text-xs text-[#687371]"><span className="inline-flex items-center gap-1"><Mail className="size-3.5" />{student.email}</span>{student.full_phone ? <span className="inline-flex items-center gap-1"><Phone className="size-3.5" />{student.full_phone}</span> : null}<span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" />تاريخ الانضمام: {dateLabel(student.created_at)}</span></div></div></div>
        <div className="rounded-lg bg-[#f3f8f6] p-3 sm:min-w-[240px]"><div className="flex items-center justify-between gap-4 text-xs text-[#586260]"><span>نسبة الإنجاز الكلية</span><span className="font-semibold text-[#007c70]">{overallPercentage}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#dfe8e4]" role="progressbar" aria-label="نسبة إنجاز الطالب" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overallPercentage}><div className="h-full rounded-full bg-[#007c70]" style={{ width: `${overallPercentage}%` }} /></div><p className="mt-2 text-[11px] text-[#687371]">{student.progress_summary ?? `${completedStages} من ${totalStages} مراحل مكتملة`}</p></div>
      </section>

      <section aria-label="مؤشرات أداء الطالب" className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <OrganizationStatCard title="المراحل المكتملة" icon={BookOpenCheck} iconSrc="/organization-progress-chart.svg" iconBadgeClassName="size-10 rounded-full bg-[#d9f5f1]"><p className="text-2xl font-semibold text-[#181d1c]">{completedStages} / {totalStages}</p><p className="mt-1 text-xs text-[#687371]">المرحلة الحالية: {student.current_stage ?? "لم يبدأ بعد"}</p></OrganizationStatCard>
        <OrganizationStatCard title="متوسط درجات التقويم" icon={Star} iconSrc="/organization-average-star.svg" iconBadgeClassName="size-12 rounded-full bg-[#dcfce7]"><p className="text-2xl font-semibold text-[#147346]">{student.average_score === null || student.average_score === undefined ? "—" : `${student.average_score}%`}</p><p className="mt-1 text-xs text-[#687371]">{student.grade_label ?? "لا توجد درجات بعد"}</p></OrganizationStatCard>
        <OrganizationStatCard title="التسليمات والمهام" icon={ClipboardCheck} iconSrc="/organization-submissions.svg" iconBadgeClassName="size-12 rounded-full bg-[#fde68a]"><p className="text-2xl font-semibold text-[#b45309]">{student.submissions_count ?? 0} / {student.submissions_total ?? 0}</p><p className="mt-1 text-xs text-[#c2410c]">{student.pending_review_count ? `${student.pending_review_count} تسليم بانتظار التصحيح` : "لا توجد تسليمات معلقة"}</p></OrganizationStatCard>
      </section>

      <section className="mt-5 overflow-hidden rounded-xl border border-[#d7e1de] bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-[#dfe7e4] p-4"><h2 className="font-semibold">تقدم المراحل</h2><span className="text-xs text-[#687371]">{totalStages} مراحل</span></div>
        {courses.length ? (
          <div className="divide-y divide-[#e4ebe8]">
            {courses.map((course) => (
              <div key={course.slug}>
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#fbfcfb] px-4 py-3">
                  <h3 className="text-sm font-semibold">{course.title}</h3>
                  <span className="text-xs text-[#687371]">{course.progress_percentage ?? 0}% · {course.completed_stages ?? 0} من {course.total_stages ?? 0} مراحل</span>
                </div>
                {course.stages?.length ? (
                  <div>
                    {course.stages.map((stage) => (
                      <article key={`${course.slug}-${stage.stage_number}`} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-[#edf1ef] px-4 py-3 sm:grid-cols-[minmax(0,1fr)_110px_100px] ${stage.is_current ? "bg-[#f3f8f6]" : ""}`}>
                        <div className="min-w-0">
                          <p className="font-medium">{stage.title}</p>
                          {stage.status_hint ? <p className="mt-1 text-xs text-[#687371]">{stage.status_hint}</p> : null}
                        </div>
                        <span className={`justify-self-start rounded-full px-2.5 py-1 text-xs ${statusClass(stage.status)}`}>{stage.status_label}</span>
                        <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
                          <span className="w-9 text-xs tabular-nums text-[#687371]">{stage.score === null ? `${stage.progress_percentage}%` : `${stage.score}%`}</span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e7efec]" role="progressbar" aria-label={`التقدم في ${stage.title}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={stage.progress_percentage}><div className="h-full rounded-full bg-[#008075]" style={{ width: `${stage.progress_percentage}%` }} /></div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : <p className="px-4 py-3 text-sm text-[#687371]">لا توجد مراحل مسجلة</p>}
              </div>
            ))}
          </div>
        ) : <div className="p-8 text-center text-sm text-[#687371]">لا توجد برامج مسجلة لهذا الطالب</div>}
      </section>

      <section className="mt-5 mb-10 overflow-hidden rounded-xl border border-[#d7e1de] bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-[#dfe7e4] p-4"><h2 className="font-semibold">آخر التسليمات والنشاطات</h2><span className="text-xs text-[#687371]">{recentSubmissions.length} تسليمات</span></div>
        {recentSubmissions.length === 0 ? <div className="p-8 text-center"><ClipboardCheck className="mx-auto size-9 text-[#99aaa5]" aria-hidden /><p className="mt-3 font-medium">لا توجد تسليمات حتى الآن</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-right text-sm"><thead className="bg-[#f3f8f6] text-xs text-[#596461]"><tr><th className="px-4 py-3 font-medium">العنصر</th><th className="px-4 py-3 font-medium">النوع</th><th className="px-4 py-3 font-medium">وقت التسليم</th><th className="px-4 py-3 font-medium">الحالة</th><th className="px-4 py-3 font-medium">الدرجة / الإجابات</th><th className="px-4 py-3 font-medium">الإجراء</th></tr></thead><tbody className="divide-y divide-[#e4ebe8]">{recentSubmissions.map((item) => <tr key={item.slug}><td className="px-4 py-3"><p className="font-medium">{item.title}</p><p className="mt-1 text-xs text-[#687371]">{item.stage_title}</p></td><td className="px-4 py-3">{item.submission_type_label} · {item.template_type_label}</td><td className="whitespace-nowrap px-4 py-3 text-xs text-[#687371]"><span className="inline-flex items-center gap-1"><Clock3 className="size-3.5" />{dateLabel(item.submitted_at)}</span></td><td className="px-4 py-3"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${statusClass(item.status)}`}>{item.status === "accepted" ? <Check className="size-3.5" aria-hidden /> : null}{item.status_label}</span></td><td className="px-4 py-3">{item.score === null ? "—" : `${item.score}%`}{item.correct_answers !== null && item.correct_answers !== undefined ? <span className="mr-1 text-xs text-[#687371]">({item.correct_answers}/{item.total_questions})</span> : null}</td><td className="px-4 py-3"><Link href={`/organization/corrections/${encodeURIComponent(item.slug)}`} className={`inline-flex min-h-9 items-center rounded-lg px-3 text-xs font-semibold ${item.needs_review ? "bg-[#00655c] text-white" : "border border-[#bdc9c6] text-[#00655c]"}`}>{item.needs_review ? "مراجعة وتصحيح" : "عرض التسليم"}</Link></td></tr>)}</tbody></table></div>}
      </section>
    </main>
  );
}
