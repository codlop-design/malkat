import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  LockKeyhole,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";

import type { TeacherDashboardSummary } from "@/src/features/teacher/types";
import { cn } from "@/src/lib/utils";

type TeacherDashboardOverviewProps = {
  summary: TeacherDashboardSummary | null;
  teacherName: string;
  foundationTitle?: string | null;
  hasSubmittedQualification?: boolean;
};

function isQualificationApproved(status: string | null): boolean {
  return status === "accepted" || status === "approved";
}

function formatStudentsCount(count: number): string {
  if (count === 1) return "طالب واحد";
  if (count === 2) return "طالبان";
  const mod100 = count % 100;
  if (mod100 >= 3 && mod100 <= 10) return `${count} طلاب`;
  return `${count} طالب`;
}

export default function TeacherDashboardOverview({
  summary,
  teacherName,
  foundationTitle,
  hasSubmittedQualification = true,
}: TeacherDashboardOverviewProps) {
  const foundationLabel = foundationTitle?.trim() || "مسار التأسيس";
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

  const isApproved = isQualificationApproved(summary.qualification_status);
  const isFoundationDone = Boolean(summary.foundation?.is_fully_activated);
  const isFullyActivated = isApproved && isFoundationDone;
  const isProgramFinished =
    isFullyActivated &&
    summary.students_count > 0 &&
    summary.overall_progress_percentage >= 100;
  const primaryCourse = summary.courses[0] ?? null;
  const courseContext = primaryCourse
    ? `في «${primaryCourse.title}»`
    : "في برنامجك";
  const step2Label = isApproved
    ? "معتمد"
    : summary.qualification_status === "rejected"
      ? summary.qualification_status_label || "مرفوض"
      : hasSubmittedQualification
        ? summary.qualification_status_label || "قيد المراجعة"
        : "بانتظار رفع البيانات";
  const heroDescription = isFullyActivated
    ? `معتمد ومفعّل ${courseContext} — يمكنك إضافة الطلاب، متابعتهم، وتصحيح التسليمات.`
    : isApproved
      ? `تم اعتماد بيانات التأهيل ${courseContext} — استكمل مسار التأسيس لتفعيل إدارة الطلاب والتصحيح.`
      : summary.qualification_status === "rejected"
        ? `توجد متطلبات مرفوضة ${courseContext} — عدّلها للانتقال إلى مسار التأسيس.`
        : `${step2Label} ${courseContext} — أكمل بيانات التأهيل أولاً ثم مسار التأسيس.`;
  const studentCapacityPct =
    summary.max_students > 0
      ? Math.min(
          100,
          Math.round((summary.students_count / summary.max_students) * 100),
        )
      : 0;

  const wizardSteps = [
    {
      num: "1",
      title: "التسجيل",
      subtitle: "مكتمل",
      state: "done" as const,
      href: null as string | null,
    },
    {
      num: "2",
      title: "بيانات التأهيل",
      subtitle: step2Label,
      state: isApproved
        ? ("done" as const)
        : summary.qualification_status === "rejected"
          ? ("rejected" as const)
          : ("active" as const),
      href: "/teacher/qualification?step=1",
    },
    {
      num: "3",
      title: foundationLabel,
      subtitle: !isApproved
        ? "بانتظار بيانات التأهيل"
        : summary.foundation
          ? `${summary.foundation.status_label} (${summary.foundation.progress_percentage}%)`
          : "متاح الآن",
      state: isFoundationDone
        ? ("done" as const)
        : isApproved
          ? ("active" as const)
          : ("locked" as const),
      href: "/teacher/qualification?step=2",
    },
    {
      num: "4",
      title: "إدارة الطلاب",
      subtitle: !isFullyActivated
        ? "بعد إتمام التأسيس"
        : summary.students_count > 0
          ? `${formatStudentsCount(summary.students_count)} (${summary.overall_progress_percentage}%)`
          : "مفعّل بالكامل",
      state: isProgramFinished
        ? ("done" as const)
        : isFullyActivated
          ? ("active" as const)
          : ("locked" as const),
      href: isFullyActivated ? "/teacher/students" : null,
    },
    {
      num: "5",
      title: "انتهاء البرنامج",
      subtitle: isProgramFinished ? "مكتمل (100%)" : "بانتظار إتمام الطلاب",
      state: isProgramFinished ? ("done" as const) : ("locked" as const),
      href: isProgramFinished ? "/teacher/reports" : null,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-[#008075] p-4 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-white/80">
                مرحباً بك في بوابة المعلم
              </p>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold",
                  isApproved
                    ? "bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-300/40"
                    : summary.qualification_status === "rejected"
                      ? "bg-rose-400/20 text-rose-100 ring-1 ring-rose-300/40"
                      : "bg-amber-400/20 text-amber-100 ring-1 ring-amber-300/40",
                )}
              >
                {isApproved ? (
                  <CheckCircle2 className="size-3.5" aria-hidden />
                ) : (
                  <AlertCircle className="size-3.5" aria-hidden />
                )}
                <span>
                  {isFullyActivated
                    ? "معتمد ومفعّل"
                    : isApproved
                      ? "قيد التأسيس"
                      : "غير مؤهل"}
                </span>
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              أهلاً، {teacherName}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-white/90">
              {heroDescription}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 justify-end">
            <Link
              href={isApproved ? "/teacher/qualification?step=2" : "/teacher/qualification?step=1"}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-[#0F4C46] transition hover:bg-white/90"
            >
              <Award className="size-4" aria-hidden />
              <span>مسار التأهيل</span>
            </Link>
            {isApproved && (!summary.foundation || summary.foundation.is_fully_activated) ? (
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

      <section
        aria-label="خطوات تفعيل حساب المعلم"
        className="rounded-3xl border border-[#D8E7E4] bg-white px-1 py-4 shadow-xs sm:px-4 sm:py-6"
      >
        <div className="relative w-full">
          <div
            aria-hidden
            className="absolute top-3.5 right-[10%] left-[10%] h-[2px] bg-[#DFE6E4] sm:top-5 sm:h-[3px]"
          />
          <div
            aria-hidden
            className="absolute top-3.5 right-[10%] h-[2px] bg-[#008075] transition-all duration-300 sm:top-5 sm:h-[3px]"
            style={{
              width: isProgramFinished
                ? "80%"
                : isFullyActivated
                  ? "60%"
                  : isApproved
                    ? "40%"
                    : "20%",
            }}
          />

          <ol className="relative grid grid-cols-5 gap-1 sm:gap-2">
            {wizardSteps.map((step) => {
              const isDone = step.state === "done";
              const isRejected = step.state === "rejected";
              const isActive = step.state === "active";
              const inner = (
                <>
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-xs ring-2 ring-white transition sm:size-10 sm:text-sm sm:ring-4",
                      step.href && "group-hover:scale-105",
                      isDone || isActive
                        ? "bg-[#008075]"
                        : isRejected
                          ? "bg-rose-600"
                          : "bg-[#CBD5D2]",
                    )}
                  >
                    {isDone ? (
                      <CheckCircle2 className="size-3.5 sm:size-5" aria-hidden />
                    ) : (
                      step.num
                    )}
                  </span>
                  <span
                    className={cn(
                      "mt-2 text-[10px] leading-tight font-bold sm:mt-3 sm:text-sm",
                      step.state === "locked"
                        ? "text-[#8C9895]"
                        : "text-[#17211f]",
                    )}
                  >
                    {step.title}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 hidden text-[9px] leading-tight font-medium min-[401px]:block sm:text-[11px]",
                      isRejected
                        ? "text-rose-600"
                        : isDone
                          ? "text-[#008075]"
                          : isActive
                            ? "text-[#53605d]"
                            : "text-[#9AA5A2]",
                    )}
                  >
                    {step.subtitle}
                  </span>
                </>
              );

              return (
                <li
                  key={step.num}
                  className="flex flex-col items-center text-center"
                >
                  {step.href ? (
                    <Link
                      href={step.href}
                      className="group flex flex-col items-center focus:outline-none"
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div className="flex flex-col items-center">{inner}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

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

        {isApproved ? (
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
        ) : (
          <div className="rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs">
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
            <p className="mt-5 text-xs font-semibold text-[#9CA3AF]">
              يتفعّل بعد اعتماد التأهيل
            </p>
          </div>
        )}

        <Link
          href={
            primaryCourse
              ? `/teacher/courses/${encodeURIComponent(primaryCourse.slug)}`
              : "/teacher"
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
                    href={`/teacher/courses/${encodeURIComponent(course.slug)}`}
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
