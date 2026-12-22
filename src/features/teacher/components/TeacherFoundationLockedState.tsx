"use client";

import { Award } from "lucide-react";
import Link from "next/link";

import type { TeacherFoundationSummary } from "@/src/features/teacher/types";

type TeacherFoundationLockedStateProps = {
  sectionTitle: string;
  foundationSummary: TeacherFoundationSummary;
};

export default function TeacherFoundationLockedState({
  sectionTitle,
  foundationSummary,
}: TeacherFoundationLockedStateProps) {
  return (
    <div
      className="rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-xs sm:p-10"
      dir="rtl"
    >
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
        <Award className="size-7" strokeWidth={1.75} aria-hidden />
      </div>
      <span className="mt-4 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
        {foundationSummary.status_label} · {foundationSummary.progress_percentage}%
      </span>
      <h1 className="mt-3 text-xl font-bold text-[#171717]">
        {sectionTitle} متاحة بعد إتمام مسار التأسيس
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#6B7280]">
        يجب إتمام رحلة تأسيس المعلم (الخطوة الثانية) واجتياز جميع البرامج
        المسندة أولاً قبل الوصول إلى {sectionTitle}.
      </p>
      <Link
        href="/teacher/qualification?step=2"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-primary/90"
      >
        <span>استكمال مسار التأسيس</span>
      </Link>
    </div>
  );
}
