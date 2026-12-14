import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";

import type { TeacherDashboardSummary } from "@/src/features/teacher/types";
import { cn } from "@/src/lib/utils";

type TeacherDashboardOverviewProps = {
  summary: TeacherDashboardSummary | null;
  teacherName: string;
};

function getQualificationBadgeStyle(status: string | null) {
  if (status === "accepted" || status === "approved") {
    return {
      container: "border-emerald-200 bg-emerald-50/80",
      badge: "bg-emerald-100 text-emerald-800",
      iconBg: "bg-emerald-600 text-white",
      isApproved: true,
    };
  }

  if (status === "rejected") {
    return {
      container: "border-rose-200 bg-rose-50/80",
      badge: "bg-rose-100 text-rose-800",
      iconBg: "bg-rose-600 text-white",
      isApproved: false,
    };
  }

  return {
    container: "border-amber-200 bg-amber-50/75",
    badge: "bg-amber-100 text-amber-800",
    iconBg: "bg-amber-500 text-white",
    isApproved: false,
  };
}

export default function TeacherDashboardOverview({
  summary,
  teacherName,
}: TeacherDashboardOverviewProps) {
  if (!summary) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xs">
        <AlertCircle
          className="mx-auto size-10 text-rose-500"
          strokeWidth={1.75}
          aria-hidden
        />
        <h1 className="mt-3 text-lg font-bold text-[#171717]">
          تعذر تحميل ملخص لوحة المعلم
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          تأكد من اتصالك بالسيرفر وحاول تحديث الصفحة مرة أخرى.
        </p>
      </div>
    );
  }

  const qualStyle = getQualificationBadgeStyle(summary.qualification_status);
  const primaryCourse = summary.courses[0] ?? null;
  const studentCapacityPct =
    summary.max_students > 0
      ? Math.min(
          100,
          Math.round((summary.students_count / summary.max_students) * 100),
        )
      : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-[#008075] p-6 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-white/80">
              مرحباً بك في بوابة المعلم
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              أهلاً، {teacherName}
            </h1>
            <p className="mt-1.5 text-sm text-white/85">
              تابع مسار تأهيلك، طلابك، والتسليمات المنتظرة للتصحيح من مكان واحد.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/teacher/qualification"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-[#0F4C46] transition hover:bg-white/90"
            >
              <Award className="size-4" aria-hidden />
              <span>مسار التأهيل</span>
            </Link>
            {qualStyle.isApproved ? (
              <Link
                href="/teacher/students"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                <Users className="size-4" aria-hidden />
                <span>إدارة الطلاب</span>
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div
        className={cn(
          "rounded-3xl border p-5 shadow-xs transition",
          qualStyle.container,
        )}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                qualStyle.iconBg,
              )}
            >
              {qualStyle.isApproved ? (
                <CheckCircle2 className="size-5" aria-hidden />
              ) : (
                <Award className="size-5" aria-hidden />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#171717]">
                  حالة مسار تأهيل المعلم
                </h2>
                <span
                  className={cn(
                    "rounded-full px-3 py-0.5 text-xs font-bold",
                    qualStyle.badge,
                  )}
                >
                  {summary.qualification_status_label ?? "لم يبدأ بعد"}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#4B5563]">
                {qualStyle.isApproved
                  ? "تم اعتماد اجتيازك من الإدارة بنجاح، يمكنك الآن إضافة طلابك ومتابعتهم وتصحيح تسليماتهم."
                  : "أكمل دروس وتقويم ومهام مسار التأهيل ليتم اعتمادك من الإدارة قبل البدء مع طلابك."}
              </p>
            </div>
          </div>

          <Link
            href="/teacher/qualification"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-white px-4 py-2 text-xs font-bold text-[#171717] shadow-xs ring-1 ring-black/10 transition hover:bg-[#F9FAFB] sm:self-center"
          >
            <span>{qualStyle.isApproved ? "عرض المسار" : "استكمال التأهيل"}</span>
            <ArrowLeft className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#6B7280]">الطلاب</span>
            <span className="flex size-10 items-center justify-center rounded-2xl bg-[#E8F6F4] text-primary">
              <Users className="size-5" aria-hidden />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#171717]">
            {summary.students_count > 0 ? (
              <>
                {summary.students_count}
                <span className="text-sm font-semibold text-[#6B7280]">
                  {" "}
                  / {summary.max_students}
                </span>
              </>
            ) : (
              "لا يوجد"
            )}
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EDF3F2]">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${studentCapacityPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#6B7280]">
            الحد الأقصى المتاح: {summary.max_students} طالب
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
            {summary.overall_progress_percentage}%
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EDF3F2]">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{
                width: `${Math.min(100, Math.max(0, summary.overall_progress_percentage))}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-[#6B7280]">
            متوسط تقدم جميع طلابك
          </p>
        </div>

        <Link
          href="/teacher/corrections"
          className="group rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs transition hover:border-amber-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#6B7280]">
              بانتظار التصحيح
            </span>
            <span className="flex size-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <ClipboardCheck className="size-5" aria-hidden />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#171717]">
            {summary.pending_corrections_count > 0
              ? summary.pending_corrections_count
              : "لا يوجد"}
          </p>
          <p className="mt-5 flex items-center gap-1 text-xs font-bold text-amber-700 group-hover:underline">
            <span>مراجعة التسليمات</span>
            <ArrowLeft className="size-3.5" aria-hidden />
          </p>
        </Link>

        <Link
          href={
            primaryCourse
              ? `/products/courses/${primaryCourse.slug}`
              : "/teacher/courses"
          }
          className="group rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs transition hover:border-primary/40 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#6B7280]">
              البرنامج المسند
            </span>
            <span className="flex size-10 items-center justify-center rounded-2xl bg-[#EEF6FF] text-sky-600">
              <BookOpen className="size-5" aria-hidden />
            </span>
          </div>
          <p className="mt-3 truncate text-lg font-extrabold text-[#171717]">
            {primaryCourse ? primaryCourse.title : "غير مسند بعد"}
          </p>
          <p className="mt-6 flex items-center gap-1 text-xs font-bold text-primary group-hover:underline">
            <span>{primaryCourse ? "معاينة البرنامج" : "عرض التفاصيل"}</span>
            <ArrowLeft className="size-3.5" aria-hidden />
          </p>
        </Link>
      </div>

      <div className="rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#171717]">
              البرنامج التدريبي للمعلم
            </h2>
            <p className="text-xs text-[#6B7280]">
              البرنامج المسند لحسابك لإدارة الطلاب ومتابعة تقدمهم
            </p>
          </div>
        </div>

        {summary.courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D5E3E0] bg-[#F9FCFB] p-6 text-center text-sm text-[#6B7280]">
            لا يوجد برنامج مسند إلى حسابك حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {summary.courses.map((course) => (
              <div
                key={course.slug}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8F1EF] bg-[#FAFDFC] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F6F4] text-primary">
                    <BookOpen className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-[#171717]">
                      {course.title}
                    </p>
                    <p className="truncate text-xs text-[#6B7280]" dir="ltr">
                      {course.slug}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/teacher/students"
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white transition hover:bg-primary/90"
                  >
                    <Users className="size-3.5" aria-hidden />
                    <span>طلاب البرنامج</span>
                  </Link>
                  <Link
                    href={`/products/courses/${course.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E3E0] bg-white px-4 py-2 text-xs font-semibold text-[#171717] transition hover:border-primary hover:text-primary"
                  >
                    <span>معاينة البرنامج</span>
                    <ArrowLeft className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
