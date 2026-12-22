"use client";

import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

import type { TeacherFoundationData } from "@/src/features/teacher/types";
import { cn } from "@/src/lib/utils";

type TeacherFoundationViewProps = {
  status: "ok" | "locked" | "error";
  data: TeacherFoundationData | null;
  message?: string;
  onGoToStep1?: () => void;
};

function getFoundationBadge(status: string) {
  if (status === "completed" || status === "accepted") {
    return {
      pill: "bg-emerald-100 text-emerald-800",
      wrapper: "border-emerald-200 bg-emerald-50/80",
    };
  }
  if (status === "rejected") {
    return {
      pill: "bg-rose-100 text-rose-800",
      wrapper: "border-rose-200 bg-rose-50/80",
    };
  }
  if (status === "locked") {
    return {
      pill: "bg-[#edf1ef] text-[#53605d]",
      wrapper: "border-[#d8e2df] bg-[#f7faf9]",
    };
  }
  return {
    pill: "bg-amber-100 text-amber-800",
    wrapper: "border-amber-200 bg-amber-50/80",
  };
}

export default function TeacherFoundationView({
  status,
  data,
  message,
  onGoToStep1,
}: TeacherFoundationViewProps) {
  if (status === "locked") {
    return (
      <div className="flex flex-col gap-6" dir="rtl">
        <div className="rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-xs sm:p-12">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
            <LockKeyhole className="size-8" strokeWidth={1.75} aria-hidden />
          </div>
          <span className="mt-4 inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            الخطوة الثانية مقفولة حالياً
          </span>
          <h1 className="mt-3 text-xl font-bold text-[#171717] sm:text-2xl">
            مسار التأسيس يُفتح بعد اعتماد الخطوة الأولى
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#6B7280]">
            {message ||
              "استكمل بيانات ومستندات التأهيل في الخطوة الأولى أولاً، وبمجرد اعتمادها سيفتح لك مسار التأسيس والاختبارات تلقائياً."}
          </p>
          {onGoToStep1 ? (
            <button
              type="button"
              onClick={onGoToStep1}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-primary/90"
            >
              <Award className="size-4" aria-hidden />
              <span>الانتقال إلى الخطوة الأولى</span>
              <ArrowLeft className="size-4" aria-hidden />
            </button>
          ) : (
            <Link
              href="/teacher/qualification?step=1"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-primary/90"
            >
              <Award className="size-4" aria-hidden />
              <span>الانتقال إلى الخطوة الأولى</span>
              <ArrowLeft className="size-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (status === "error" || !data) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xs">
        <AlertCircle
          className="mx-auto size-10 text-rose-500"
          strokeWidth={1.75}
          aria-hidden
        />
        <h1 className="mt-3 text-lg font-bold text-[#171717]">
          تعذر تحميل مسار التأسيس
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          {message || "تأكد من اتصالك بالسيرفر وحاول تحديث الصفحة."}
        </p>
      </div>
    );
  }

  const badge = getFoundationBadge(data.status);

  return (
    <div className="flex flex-col gap-6" dir="rtl">
      <div className="rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
              <Sparkles className="size-3.5" aria-hidden />
              <span>الخطوة الثانية من التأهيل · مسار التأسيس</span>
            </span>
            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              رحلة تأسيس المعلم ({data.progress_percentage}%)
            </h1>
            <p className="mt-1 text-sm text-white/85">
              أكمل البرامج التأسيسية ومراحلها واختباراتها لتفعيل حسابك بالكامل.
            </p>
          </div>
          <span
            className={cn(
              "self-start rounded-full px-4 py-1.5 text-xs font-bold sm:self-center",
              badge.pill,
            )}
          >
            {data.status_label}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/12 p-4 backdrop-blur-xs">
            <p className="text-xs text-white/80">البرامج المكتملة</p>
            <p className="mt-1 text-xl font-extrabold">
              {data.completed_courses_count} / {data.total_courses_count}
            </p>
          </div>
          <div className="rounded-2xl bg-white/12 p-4 backdrop-blur-xs">
            <p className="text-xs text-white/80">بانتظار المراجعة</p>
            <p className="mt-1 text-xl font-extrabold">
              {data.pending_review_count}
            </p>
          </div>
          <div className="rounded-2xl bg-white/12 p-4 backdrop-blur-xs">
            <p className="text-xs text-white/80">حالة التفعيل النهائي</p>
            <p className="mt-1 flex items-center gap-1.5 text-base font-bold">
              {data.is_fully_activated ? (
                <>
                  <CheckCircle2 className="size-4 text-emerald-300" aria-hidden />
                  <span>مفعّل بالكامل</span>
                </>
              ) : (
                <>
                  <Clock className="size-4 text-amber-200" aria-hidden />
                  <span>بانتظار الإتمام</span>
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {data.courses.length === 0 ? (
        <div className="rounded-3xl border border-[#E5EFED] bg-white p-8 text-center shadow-xs">
          <CheckCircle2
            className="mx-auto size-11 text-emerald-600"
            aria-hidden
          />
          <h2 className="mt-3 text-lg font-bold text-[#171717]">
            {data.is_fully_activated
              ? "حسابك مفعّل بالكامل"
              : "لا توجد برامج تأسيسية مضافة حالياً"}
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            {data.is_fully_activated
              ? "لا توجد برامج تأسيسية مطلوبة إضافية، يمكنك إضافة الطلاب ومتابعتهم الآن."
              : "ستظهر هنا البرامج التأسيسية المخصصة لك فور توفرها."}
          </p>
          {data.is_fully_activated ? (
            <Link
              href="/teacher/students"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-primary/90"
            >
              <span>إدارة الطلاب</span>
              <ArrowLeft className="size-4" aria-hidden />
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.courses.map((course) => {
            const pct = Math.max(
              0,
              Math.min(100, Math.round(course.progress_percentage ?? 0)),
            );
            return (
              <article
                key={course.slug}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8F6F4] text-primary">
                        <BookOpen className="size-5" aria-hidden />
                      </span>
                      <div>
                        <h2 className="text-base font-bold text-[#171717]">
                          {course.title}
                        </h2>
                        {course.total_stages != null ? (
                          <p className="mt-0.5 text-xs text-[#6B7280]">
                            المراحل المكتملة: {course.completed_stages ?? 0} /{" "}
                            {course.total_stages}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    {course.status_label ? (
                      <span className="rounded-full bg-[#F3F6F5] px-3 py-1 text-xs font-bold text-[#374151]">
                        {course.status_label}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#4B5563]">
                      <span>نسبة الإنجاز</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#E5EFED]">
                      <div
                        className="h-full rounded-full bg-primary transition-[width]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <Link
                  href={`/teacher/foundation/courses/${encodeURIComponent(course.slug)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white transition hover:bg-primary/90"
                >
                  <span>متابعة البرنامج التأسيسي</span>
                  <ArrowLeft className="size-4" aria-hidden />
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
