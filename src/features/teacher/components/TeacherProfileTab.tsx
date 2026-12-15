"use client";

import {
  AlertCircle,
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import BookLoader from "@/src/components/BookLoader";
import type { TeacherDashboardSummary } from "@/src/features/teacher/types";
import { apiClient } from "@/src/lib/apiClient";
import { cn } from "@/src/lib/utils";

export default function TeacherProfileTab() {
  const [summary, setSummary] = useState<TeacherDashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void apiClient
      .get<{ success?: boolean; data?: TeacherDashboardSummary }>(
        TEACHER_API_ENDPOINTS.dashboard,
      )
      .then(({ data, status }) => {
        if (cancelled) return;
        if (status >= 400 || !data.success || !data.data) {
          setHasError(true);
          return;
        }
        setSummary(data.data);
      })
      .catch(() => {
        if (!cancelled) setHasError(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[260px] items-center justify-center rounded-3xl border border-[#E5EFED] bg-white">
        <BookLoader label="جارٍ تحميل الملف التعريفي" />
      </div>
    );
  }

  if (hasError || !summary) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center">
        <AlertCircle
          className="mx-auto size-9 text-rose-500"
          strokeWidth={1.75}
          aria-hidden
        />
        <p className="mt-3 text-sm font-bold text-[#171717]">
          تعذر تحميل بيانات لوحة المعلم
        </p>
        <Link
          href="/teacher"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-bold text-white"
        >
          <span>فتح لوحة المعلم</span>
          <ArrowLeft className="size-3.5" aria-hidden />
        </Link>
      </div>
    );
  }

  const isAccepted =
    summary.qualification_status === "accepted" ||
    summary.qualification_status === "approved";
  const primaryCourse = summary.courses[0] ?? null;

  return (
    <div className="flex flex-col gap-5" dir="rtl">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-[#008075] p-5 text-white sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold">
              لوحة المعلم
            </span>
            <span
              className={cn(
                "rounded-full px-3 py-0.5 text-xs font-bold",
                isAccepted
                  ? "bg-emerald-400/20 text-emerald-100"
                  : "bg-amber-400/20 text-amber-100",
              )}
            >
              {summary.qualification_status_label ?? "قيد التأهيل"}
            </span>
          </div>
          <h2 className="mt-2 text-xl font-bold">بوابة المعلم</h2>
          <p className="mt-1 text-xs text-white/85">
            انتقل سريعاً لإدارة طلابك، مسار التأهيل، ومراجعة التسليمات.
          </p>
        </div>

        <Link
          href="/teacher"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#0F4C46] transition hover:bg-white/90 sm:self-center"
        >
          <LayoutDashboard className="size-4" aria-hidden />
          <span>فتح لوحة المعلم الكاملة</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E5EFED] bg-[#FAFDFC] p-4">
          <p className="text-xs font-semibold text-[#6B7280]">الطلاب</p>
          <p className="mt-1.5 text-xl font-extrabold text-[#171717]">
            {summary.students_count > 0
              ? `${summary.students_count} / ${summary.max_students}`
              : "لا يوجد"}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5EFED] bg-[#FAFDFC] p-4">
          <p className="text-xs font-semibold text-[#6B7280]">الإنجاز العام</p>
          <p className="mt-1.5 text-xl font-extrabold text-primary">
            {summary.overall_progress_percentage}%
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5EFED] bg-[#FAFDFC] p-4">
          <p className="text-xs font-semibold text-[#6B7280]">
            بانتظار التصحيح
          </p>
          <p className="mt-1.5 text-xl font-extrabold text-amber-600">
            {summary.pending_corrections_count > 0
              ? summary.pending_corrections_count
              : "لا يوجد"}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5EFED] bg-[#FAFDFC] p-4">
          <p className="text-xs font-semibold text-[#6B7280]">البرنامج</p>
          <p className="mt-1.5 truncate text-sm font-bold text-[#171717]">
            {primaryCourse ? primaryCourse.title : "غير مسند"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Link
          href="/teacher/qualification"
          className="flex items-center justify-between rounded-2xl border border-[#E5EFED] bg-white p-4 transition hover:border-primary/40 hover:bg-[#FAFDFC]"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#E8F6F4] text-primary">
              <Award className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-bold text-[#171717]">مسار التأهيل</p>
              <p className="text-xs text-[#6B7280]">
                متابعة حالة الاعتماد ورفع المتطلبات
              </p>
            </div>
          </div>
          <ArrowLeft className="size-4 text-[#9CA3AF]" aria-hidden />
        </Link>

        {isAccepted ? (
          <>
            <Link
              href="/teacher/students"
              className="flex items-center justify-between rounded-2xl border border-[#E5EFED] bg-white p-4 transition hover:border-primary/40 hover:bg-[#FAFDFC]"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#E8F6F4] text-primary">
                  <Users className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#171717]">
                    إدارة الطلاب
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    إضافة ومتابعة تقدم الطلاب
                  </p>
                </div>
              </div>
              <ArrowLeft className="size-4 text-[#9CA3AF]" aria-hidden />
            </Link>

            <Link
              href="/teacher/corrections"
              className="flex items-center justify-between rounded-2xl border border-[#E5EFED] bg-white p-4 transition hover:border-primary/40 hover:bg-[#FAFDFC]"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <ClipboardCheck className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#171717]">
                    مراجعة التسليمات
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    تصحيح التقويمات والمهام الأدائية
                  </p>
                </div>
              </div>
              <ArrowLeft className="size-4 text-[#9CA3AF]" aria-hidden />
            </Link>
          </>
        ) : null}

        {primaryCourse ? (
          <Link
            href={`/teacher/courses/${encodeURIComponent(primaryCourse.slug)}`}
            className="flex items-center justify-between rounded-2xl border border-[#E5EFED] bg-white p-4 transition hover:border-primary/40 hover:bg-[#FAFDFC]"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#EEF6FF] text-sky-600">
                <BookOpen className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#171717]">
                  {primaryCourse.title}
                </p>
                <p className="text-xs text-[#6B7280]">معاينة صفحة البرنامج</p>
              </div>
            </div>
            <ArrowLeft className="size-4 text-[#9CA3AF]" aria-hidden />
          </Link>
        ) : (
          <Link
            href="/teacher/reports"
            className="flex items-center justify-between rounded-2xl border border-[#E5EFED] bg-white p-4 transition hover:border-primary/40 hover:bg-[#FAFDFC]"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#EEF6FF] text-sky-600">
                <BarChart3 className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-bold text-[#171717]">التقارير</p>
                <p className="text-xs text-[#6B7280]">
                  ملخص الإنجاز والتسليمات المتأخرة
                </p>
              </div>
            </div>
            <ArrowLeft className="size-4 text-[#9CA3AF]" aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}
