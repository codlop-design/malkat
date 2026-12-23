"use client";

import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Filter,
  RotateCcw,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { type MouseEvent, useState } from "react";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";

import { fetchTeacherReports } from "@/src/features/teacher/api/reportsClient";
import {
  formatTeacherDateTime,
  SUBMISSION_TYPE_LABELS,
} from "@/src/features/teacher/components/correctionLabels";
import TeacherFoundationLockedState from "@/src/features/teacher/components/TeacherFoundationLockedState";
import TeacherUnqualifiedState from "@/src/features/teacher/components/TeacherUnqualifiedState";
import type {
  TeacherCourseSummary,
  TeacherFoundationSummary,
  TeacherQualificationStatus,
  TeacherReportData,
} from "@/src/features/teacher/types";

type TeacherReportsViewProps = {
  initialData: TeacherReportData | null;
  availableCourses: TeacherCourseSummary[];
  qualificationStatus: TeacherQualificationStatus | null;
  foundationSummary?: TeacherFoundationSummary | null;
};

export default function TeacherReportsView({
  initialData,
  availableCourses,
  qualificationStatus,
  foundationSummary,
}: TeacherReportsViewProps) {
  const [data, setData] = useState<TeacherReportData | null>(initialData);
  const [courseSlug, setCourseSlug] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const isQualified =
    qualificationStatus === "accepted" || qualificationStatus === "approved";

  if (!isQualified) {
    return <TeacherUnqualifiedState sectionTitle="تقارير المعلم" />;
  }

  if (!data && foundationSummary && !foundationSummary.is_fully_activated) {
    return (
      <TeacherFoundationLockedState
        sectionTitle="تقارير المعلم"
        foundationSummary={foundationSummary}
      />
    );
  }

  if (!data) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xs">
        <AlertCircle
          className="mx-auto size-10 text-rose-500"
          strokeWidth={1.75}
          aria-hidden
        />
        <h1 className="mt-3 text-lg font-bold text-[#171717]">
          تعذر تحميل تقارير المعلم
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          تأكد من اتصالك بالسيرفر وحاول تحديث الصفحة.
        </p>
      </div>
    );
  }

  async function applyFilters(
    nextCourse = courseSlug,
    nextFrom = fromDate,
    nextTo = toDate,
  ) {
    if (nextFrom && nextTo && nextTo < nextFrom) {
      toast.error("تاريخ النهاية يجب أن يكون مساوياً أو بعد تاريخ البداية");
      return;
    }

    setIsLoading(true);
    const fresh = await fetchTeacherReports({
      course_slug: nextCourse,
      from_date: nextFrom,
      to_date: nextTo,
    });
    setIsLoading(false);

    if (!fresh) {
      toast.error("تعذر تحديث التقارير");
      return;
    }

    setData(fresh);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (fromDate && toDate && toDate < fromDate) {
      toast.error("لا يمكن أن يكون تاريخ النهاية قبل تاريخ البداية");
      return;
    }
    void applyFilters();
  }

  function handleReset() {
    setCourseSlug("");
    setFromDate("");
    setToDate("");
    void applyFilters("", "", "");
  }

  function openDatePicker(event: MouseEvent<HTMLInputElement>) {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Ignore browsers that restrict programmatic showPicker
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7">
        <div className="flex flex-col gap-1">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
            <BarChart3 className="size-3.5" aria-hidden />
            <span>تقارير المعلم</span>
          </span>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            تقارير الإنجاز والمتابعة
          </h1>
          <p className="text-sm text-white/85">
            متابعة نسب إنجاز الطلاب، التسليمات المتأخرة، والمهام المنتظرة
            للتصحيح.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-5 grid grid-cols-1 gap-3 rounded-2xl bg-white/95 p-4 text-[#171717] shadow-xs sm:flex sm:flex-wrap sm:items-end"
        >
          {availableCourses.length > 1 ? (
            <div className="sm:min-w-[180px] sm:flex-1">
              <label
                htmlFor="report-course-filter"
                className="mb-1.5 block text-xs font-bold text-[#4B5563]"
              >
                البرنامج
              </label>
              <div className="relative">
                <select
                  id="report-course-filter"
                  value={courseSlug}
                  onChange={(e) => setCourseSlug(e.target.value)}
                  className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-[#D9E5E3] bg-white pr-3.5 pl-9 text-xs font-semibold text-[#171717] outline-none transition hover:border-primary/60 focus:border-primary"
                >
                  <option value="">كل البرامج</option>
                  {availableCourses.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#53605d]" aria-hidden />
              </div>
            </div>
          ) : null}

          <div className="sm:min-w-[165px] sm:flex-1">
            <label
              htmlFor="report-from-date"
              className="mb-1.5 block text-xs font-bold text-[#4B5563]"
            >
              من تاريخ
            </label>
            <input
              id="report-from-date"
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onClick={openDatePicker}
              onChange={(e) => {
                const nextFrom = e.target.value;
                setFromDate(nextFrom);
                if (nextFrom && toDate && toDate < nextFrom) {
                  setToDate("");
                }
              }}
              className="h-10 w-full cursor-pointer rounded-xl border border-[#D9E5E3] bg-white px-3.5 text-xs font-semibold text-[#171717] outline-none transition hover:border-primary/60 focus:border-primary"
            />
          </div>

          <div className="sm:min-w-[165px] sm:flex-1">
            <label
              htmlFor="report-to-date"
              className="mb-1.5 block text-xs font-bold text-[#4B5563]"
            >
              إلى تاريخ
            </label>
            <input
              id="report-to-date"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onClick={openDatePicker}
              onChange={(e) => {
                const nextTo = e.target.value;
                if (fromDate && nextTo && nextTo < fromDate) {
                  toast.error("لا يمكن أن يكون تاريخ النهاية قبل تاريخ البداية");
                  return;
                }
                setToDate(nextTo);
              }}
              className="h-10 w-full cursor-pointer rounded-xl border border-[#D9E5E3] bg-white px-3.5 text-xs font-semibold text-[#171717] outline-none transition hover:border-primary/60 focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-5 text-xs font-bold text-white shadow-xs transition hover:bg-primary/90 disabled:opacity-60 sm:flex-initial"
            >
              {isLoading ? (
                <BookLoader size="xs" showLabel={false} tone="inverse" label="جارٍ تطبيق التصفية" />
              ) : (
                <Filter className="size-3.5" aria-hidden />
              )}
              <span>تطبيق</span>
            </button>

            {courseSlug || fromDate || toDate ? (
              <button
                type="button"
                disabled={isLoading}
                onClick={handleReset}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D5E3E0] bg-white px-4 text-xs font-bold text-[#4B5563] transition hover:bg-[#EEF4F3] sm:flex-initial"
              >
                <RotateCcw className="size-3.5" aria-hidden />
                <span>إعادة تعيين</span>
              </button>
            ) : null}
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#6B7280]">
              عدد الطلاب
            </span>
            <span className="flex size-10 items-center justify-center rounded-2xl bg-[#E8F6F4] text-primary">
              <Users className="size-5" aria-hidden />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#171717]">
            {data.summary.students_count > 0
              ? data.summary.students_count
              : "لا يوجد"}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#6B7280]">
              الإنجاز العام
            </span>
            <span className="flex size-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="size-5" aria-hidden />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#171717]">
            {data.summary.overall_progress_percentage}%
          </p>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E5EFED]">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{
                width: `${Math.min(100, Math.max(0, data.summary.overall_progress_percentage))}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#6B7280]">
              بانتظار التصحيح
            </span>
            <span className="flex size-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <ClipboardCheck className="size-5" aria-hidden />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-amber-600">
            {data.summary.pending_corrections_count > 0
              ? data.summary.pending_corrections_count
              : "لا يوجد"}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#6B7280]">
              التسليمات المتأخرة
            </span>
            <span className="flex size-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertTriangle className="size-5" aria-hidden />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-rose-600">
            {data.summary.late_submissions_count > 0
              ? data.summary.late_submissions_count
              : "لا يوجد"}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E5EFED] bg-white shadow-xs">
        <div className="border-b border-[#EEF4F3] px-6 py-4">
          <h2 className="text-base font-bold text-[#171717]">
            نسب إنجاز الطلاب ({data.students.length})
          </h2>
        </div>

        {data.students.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#6B7280]">
            لا توجد بيانات طلاب لعرضها.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right">
              <thead>
                <tr className="border-b border-[#E8F1EF] bg-[#F1F6F5] text-xs font-bold text-[#4B5563]">
                  <th className="px-5 py-3">الطالب</th>
                  <th className="px-4 py-3">المرحلة الحالية</th>
                  <th className="px-4 py-3">نسبة الإنجاز</th>
                  <th className="px-4 py-3 text-center">منتظر تصحيح</th>
                  <th className="px-5 py-3 text-center">متأخر</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F3] text-sm">
                {data.students.map((row) => (
                  <tr key={row.slug} className="hover:bg-[#FAFDFC]">
                    <td className="px-5 py-3.5 font-bold text-[#171717]">
                      <Link
                        href={`/teacher/students/${row.slug}`}
                        className="hover:text-primary hover:underline"
                      >
                        {row.name}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-[#4B5563]">
                      {row.current_stage ?? "لم يبدأ بعد"}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex max-w-[180px] items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E5EFED]">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{
                              width: `${Math.min(100, Math.max(0, row.progress_percentage))}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs font-bold text-primary">
                          {row.progress_percentage}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className="inline-flex min-w-7 justify-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        {row.pending_submissions > 0
                          ? row.pending_submissions
                          : "لا يوجد"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="inline-flex min-w-7 justify-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                        {row.late_submissions > 0
                          ? row.late_submissions
                          : "لا يوجد"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#171717]">
              المهام المنتظرة للتصحيح ({data.pending_corrections.length})
            </h2>
            <Link
              href="/teacher/corrections"
              className="text-xs font-bold text-primary hover:underline"
            >
              عرض الكل
            </Link>
          </div>

          {data.pending_corrections.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[#D5E3E0] bg-[#FAFDFC] p-6 text-center text-xs text-[#6B7280]">
              لا توجد مهام منتظرة للتصحيح حالياً.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {data.pending_corrections.map((item) => {
                const submittedLabel = formatTeacherDateTime(item.submitted_at);
                return (
                  <Link
                    key={item.slug}
                    href={`/teacher/corrections/${item.slug}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8F1EF] bg-[#FAFDFC] px-4 py-3 transition hover:border-primary/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#171717]">
                        {item.title ?? "تسليم"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6B7280]">
                        {item.student_name ?? "طالب"} •{" "}
                        {SUBMISSION_TYPE_LABELS[item.submission_type] ??
                          item.submission_type}
                        {submittedLabel ? ` • ${submittedLabel}` : ""}
                      </p>
                    </div>
                    <ArrowLeft
                      className="size-4 shrink-0 text-primary"
                      aria-hidden
                    />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-base font-bold text-[#171717]">
            التسليمات المتأخرة ({data.late_submissions.length})
          </h2>

          {data.late_submissions.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[#D5E3E0] bg-[#FAFDFC] p-6 text-center text-xs text-[#6B7280]">
              لا توجد تسليمات متأخرة حالياً.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {data.late_submissions.map((item, idx) => {
                const dueLabel = formatTeacherDateTime(item.due_at);
                const submittedLabel = formatTeacherDateTime(
                  item.submitted_at ?? null,
                );
                return (
                  <div
                    key={`${item.slug ?? item.student_slug ?? idx}-${item.task_title ?? idx}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-rose-50/40 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#171717]">
                        {item.task_title ?? "مهمة"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6B7280]">
                        {item.student_name ?? "طالب"}
                        {item.stage_title ? ` • ${item.stage_title}` : ""}
                      </p>
                      {dueLabel || submittedLabel ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700">
                          <Clock className="size-3" aria-hidden />
                          <span>
                            {dueLabel
                              ? `الموعد: ${dueLabel}`
                              : `تاريخ التسليم: ${submittedLabel}`}
                          </span>
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {item.slug ? (
                        <Link
                          href={`/teacher/corrections/${item.slug}`}
                          className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-white hover:bg-primary/90"
                        >
                          مراجعة
                        </Link>
                      ) : null}
                      {item.student_slug ? (
                        <Link
                          href={`/teacher/students/${item.student_slug}`}
                          className="rounded-full bg-white px-3 py-1 text-xs font-bold text-primary ring-1 ring-[#D5E3E0] hover:border-primary"
                        >
                          الطالب
                        </Link>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
