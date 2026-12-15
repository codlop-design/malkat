import { ArrowLeft, Award } from "lucide-react";
import Link from "next/link";

type TeacherUnqualifiedStateProps = {
  sectionTitle: string;
};

export default function TeacherUnqualifiedState({
  sectionTitle,
}: TeacherUnqualifiedStateProps) {
  return (
    <div
      className="rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-xs sm:p-12"
      dir="rtl"
    >
      <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
        <Award className="size-8" strokeWidth={1.75} aria-hidden />
      </div>

      <span className="mt-4 inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
        غير مؤهل بعد
      </span>

      <h1 className="mt-3 text-xl font-bold text-[#171717] sm:text-2xl">
        {sectionTitle} متاحة بعد اعتماد التأهيل
      </h1>

      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#6B7280]">
        حسابك غير مؤهل حالياً لاستخدام هذا القسم. استكمل مسار التأهيل أولاً
        وبمجرد اعتماد الإدارة ستتفعّل جميع الصلاحيات تلقائياً.
      </p>

      <Link
        href="/teacher/qualification"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-primary/90"
      >
        <Award className="size-4" aria-hidden />
        <span>استكمال مسار التأهيل</span>
        <ArrowLeft className="size-4" aria-hidden />
      </Link>
    </div>
  );
}
