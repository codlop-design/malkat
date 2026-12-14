"use client";

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Edit3,
  Mail,
  Phone,
  Power,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";

import { toggleTeacherStudentStatus } from "@/src/features/teacher/api/studentsClient";
import TeacherStudentFormModal from "@/src/features/teacher/components/TeacherStudentFormModal";
import type {
  TeacherCourseSummary,
  TeacherQualificationStatus,
  TeacherStudentItem,
} from "@/src/features/teacher/types";
import { cn } from "@/src/lib/utils";

type TeacherStudentDetailViewProps = {
  student: TeacherStudentItem;
  availableCourses: TeacherCourseSummary[];
  qualificationStatus: TeacherQualificationStatus | null;
};

export default function TeacherStudentDetailView({
  student: initialStudent,
  availableCourses,
  qualificationStatus,
}: TeacherStudentDetailViewProps) {
  const router = useRouter();
  const [student, setStudent] = useState<TeacherStudentItem>(initialStudent);
  const [modalOpen, setModalOpen] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const isQualified =
    qualificationStatus === "accepted" || qualificationStatus === "approved";

  async function handleToggleStatus() {
    if (!isQualified || isToggling) return;

    setIsToggling(true);
    const result = await toggleTeacherStudentStatus(student.slug);
    setIsToggling(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    setStudent((prev) => ({
      ...prev,
      is_active: result.is_active ?? !prev.is_active,
    }));
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link
          href="/teacher/students"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E3E0] bg-white px-4 py-2 text-xs font-bold text-[#171717] transition hover:border-primary hover:text-primary"
        >
          <ArrowRight className="size-3.5" aria-hidden />
          <span>العودة لقائمة الطلاب</span>
        </Link>
      </div>

      <div className="rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[#171717]">
                {student.name}
              </h1>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold",
                  student.is_active
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-rose-100 text-rose-800",
                )}
              >
                {student.is_active ? (
                  <CheckCircle2 className="size-3.5" aria-hidden />
                ) : null}
                <span>{student.is_active ? "نشط" : "موقوف"}</span>
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[#6B7280]">
              <span className="inline-flex items-center gap-1.5" dir="ltr">
                <Mail className="size-3.5 text-primary" aria-hidden />
                {student.email}
              </span>
              {student.full_phone ? (
                <span className="inline-flex items-center gap-1.5" dir="ltr">
                  <Phone className="size-3.5 text-primary" aria-hidden />+
                  {student.full_phone}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!isQualified}
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E3E0] bg-white px-4 py-2 text-xs font-bold text-[#171717] transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Edit3 className="size-3.5" aria-hidden />
              <span>تعديل البيانات</span>
            </button>

            <button
              type="button"
              disabled={!isQualified || isToggling}
              onClick={() => void handleToggleStatus()}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50",
                student.is_active
                  ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
                  : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100",
              )}
            >
              {isToggling ? (
                <BookLoader size="xs" showLabel={false} label="جارٍ تحديث حالة الحساب" />
              ) : (
                <Power className="size-3.5" aria-hidden />
              )}
              <span>{student.is_active ? "إيقاف الحساب" : "تفعيل الحساب"}</span>
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E8F1EF] bg-[#FAFDFC] p-4">
            <p className="text-xs font-semibold text-[#6B7280]">
              نسبة الإنجاز الكلية
            </p>
            <div className="mt-2 flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" aria-hidden />
              <span className="text-xl font-extrabold text-[#171717]">
                {student.progress_percentage}%
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E5EFED]">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, student.progress_percentage))}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8F1EF] bg-[#FAFDFC] p-4">
            <p className="text-xs font-semibold text-[#6B7280]">
              المرحلة الحالية
            </p>
            <p className="mt-2 text-sm font-bold text-[#171717]">
              {student.current_stage ?? "لم يبدأ بعد"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8F1EF] bg-[#FAFDFC] p-4">
            <p className="text-xs font-semibold text-[#6B7280]">
              حالة آخر تسليم
            </p>
            <p className="mt-2 text-sm font-bold text-[#171717]">
              {student.last_submission_status_label ?? "لا يوجد تسليم بعد"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-[#171717]">
          تقدم الطالب في البرنامج ({student.courses.length})
        </h2>

        {student.courses.length === 0 ? (
          <p className="mt-4 text-sm text-[#6B7280]">
            لا توجد برامج مسجلة لهذا الطالب.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {student.courses.map((course) => {
              const pct = course.progress_percentage ?? 0;
              return (
                <div
                  key={course.slug}
                  className="rounded-2xl border border-[#E8F1EF] bg-[#FAFDFC] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="size-4 text-primary" aria-hidden />
                      <span className="text-sm font-bold text-[#171717]">
                        {course.title}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-primary">
                      {course.completed_lessons ?? 0} /{" "}
                      {course.total_lessons ?? 0} درس ({pct}%)
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E5EFED]">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <TeacherStudentFormModal
        open={modalOpen}
        editingStudent={student}
        availableCourses={availableCourses}
        onClose={() => setModalOpen(false)}
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}
