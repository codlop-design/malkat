import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Users,
} from "lucide-react";
import Link from "next/link";

import type { TeacherCourseSummary } from "@/src/features/teacher/types";

type TeacherCoursesViewProps = {
  courses: TeacherCourseSummary[] | null;
};

export default function TeacherCoursesView({
  courses,
}: TeacherCoursesViewProps) {
  if (!courses) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xs">
        <AlertCircle
          className="mx-auto size-10 text-rose-500"
          strokeWidth={1.75}
          aria-hidden
        />
        <h1 className="mt-3 text-lg font-bold text-[#171717]">
          تعذر تحميل البرامج المسندة
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          تأكد من اتصالك بالسيرفر وحاول تحديث الصفحة.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F6F4] px-3 py-1 text-xs font-bold text-primary">
              <BookOpen className="size-3.5" aria-hidden />
              <span>برامج المعلم</span>
            </span>
            <h1 className="mt-2 text-2xl font-bold text-[#171717]">
              البرامج المسندة لك ({courses.length})
            </h1>
            <p className="mt-1 text-sm text-[#6B7280]">
              المساقات المتاحة لك لإضافة الطلاب ومتابعة تقدمهم وتصحيح تسليماتهم.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/teacher/students"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white transition hover:bg-primary/90"
            >
              <Users className="size-3.5" aria-hidden />
              <span>الطلاب</span>
            </Link>
            <Link
              href="/teacher/corrections"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E3E0] bg-white px-4 py-2 text-xs font-bold text-[#171717] transition hover:border-primary hover:text-primary"
            >
              <ClipboardCheck className="size-3.5" aria-hidden />
              <span>التسليمات</span>
            </Link>
          </div>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D5E3E0] bg-white p-10 text-center shadow-xs">
          <BookOpen
            className="mx-auto size-10 text-[#9CA3AF]"
            strokeWidth={1.5}
            aria-hidden
          />
          <h2 className="mt-3 text-base font-bold text-[#171717]">
            لا توجد برامج مسندة حالياً
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            تواصل مع الجهة أو الإدارة لإسناد البرامج لحسابك.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {courses.map((course) => (
            <div
              key={course.slug}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E5EFED] bg-white p-5 shadow-xs transition hover:border-primary/35 hover:shadow-md"
            >
              <div className="flex items-start gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8F6F4] text-primary">
                  <BookOpen className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[#171717]">
                    {course.title}
                  </h2>
                  <p className="mt-1 truncate text-xs text-[#6B7280]" dir="ltr">
                    {course.slug}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[#F0F5F4] pt-3.5">
                <Link
                  href="/teacher/students"
                  className="inline-flex items-center gap-1 rounded-full bg-[#F1F8F7] px-3.5 py-1.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
                >
                  <span>متابعة الطلاب</span>
                  <ArrowLeft className="size-3.5" aria-hidden />
                </Link>
                <Link
                  href={`/products/courses/${course.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5EFED] px-3.5 py-1.5 text-xs font-semibold text-[#4B5563] transition hover:border-primary/40 hover:text-primary"
                >
                  <span>معاينة البرنامج</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
