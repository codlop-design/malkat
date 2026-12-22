"use client";

import {
  AlertCircle,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Power,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";

import {
  fetchTeacherStudents,
  toggleTeacherStudentStatus,
} from "@/src/features/teacher/api/studentsClient";
import TeacherFoundationLockedState from "@/src/features/teacher/components/TeacherFoundationLockedState";
import TeacherStudentFormModal from "@/src/features/teacher/components/TeacherStudentFormModal";
import TeacherUnqualifiedState from "@/src/features/teacher/components/TeacherUnqualifiedState";
import type {
  TeacherCourseSummary,
  TeacherFoundationSummary,
  TeacherQualificationStatus,
  TeacherStudentItem,
  TeacherStudentsListData,
} from "@/src/features/teacher/types";
import { cn } from "@/src/lib/utils";

type TeacherStudentsViewProps = {
  initialData: TeacherStudentsListData | null;
  availableCourses: TeacherCourseSummary[];
  qualificationStatus: TeacherQualificationStatus | null;
  foundationSummary?: TeacherFoundationSummary | null;
};

export default function TeacherStudentsView({
  initialData,
  availableCourses,
  qualificationStatus,
  foundationSummary,
}: TeacherStudentsViewProps) {
  const [data, setData] = useState<TeacherStudentsListData | null>(initialData);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "1" | "0">("");
  const [isLoading, setIsLoading] = useState(false);
  const [togglingSlug, setTogglingSlug] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] =
    useState<TeacherStudentItem | null>(null);

  const isQualified =
    qualificationStatus === "accepted" || qualificationStatus === "approved";

  if (!isQualified) {
    return <TeacherUnqualifiedState sectionTitle="إدارة الطلاب" />;
  }

  if (!data && foundationSummary && !foundationSummary.is_fully_activated) {
    return (
      <TeacherFoundationLockedState
        sectionTitle="إدارة الطلاب"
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
          تعذر تحميل قائمة الطلاب
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          تأكد من اتصالك بالسيرفر وحاول تحديث الصفحة.
        </p>
      </div>
    );
  }

  const canAddMore =
    isQualified && data.meta.students_count < data.meta.max_students;

  async function loadPage(
    page = 1,
    nextSearch = search,
    nextStatus = statusFilter,
  ) {
    setIsLoading(true);
    const fresh = await fetchTeacherStudents({
      page,
      search: nextSearch,
      is_active: nextStatus,
    });
    setIsLoading(false);

    if (!fresh) {
      toast.error("تعذر تحديث قائمة الطلاب");
      return;
    }

    setData(fresh);
  }

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    void loadPage(1, search, statusFilter);
  }

  function handleFilterChange(nextStatus: "" | "1" | "0") {
    setStatusFilter(nextStatus);
    void loadPage(1, search, nextStatus);
  }

  async function handleToggleStatus(student: TeacherStudentItem) {
    if (!isQualified || togglingSlug) return;

    setTogglingSlug(student.slug);
    const result = await toggleTeacherStudentStatus(student.slug);
    setTogglingSlug(null);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    setData((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((item) =>
              item.slug === student.slug
                ? { ...item, is_active: result.is_active ?? !item.is_active }
                : item,
            ),
          }
        : prev,
    );
  }

  const capacityPercent =
    data.meta.max_students > 0
      ? Math.min(
          100,
          Math.round((data.meta.students_count / data.meta.max_students) * 100),
        )
      : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
              <Users className="size-3.5" aria-hidden />
              <span>إدارة ومتابعة الطلاب</span>
            </span>
            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              قائمة الطلاب ({data.meta.students_count} / {data.meta.max_students})
            </h1>
            <p className="mt-1 text-sm text-white/85">
              أضف طلابك وتابع المرحلة الحالية ونسبة الإنجاز وحالة آخر تسليم.
            </p>
          </div>

          <button
            type="button"
            disabled={!canAddMore}
            onClick={() => {
              setEditingStudent(null);
              setModalOpen(true);
            }}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0F4C46] shadow-xs transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <UserPlus className="size-4" aria-hidden />
            <span>إضافة طالب جديد</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                data.meta.students_count >= data.meta.max_students
                  ? "bg-amber-300"
                  : "bg-white",
              )}
              style={{ width: `${capacityPercent}%` }}
            />
          </div>
          <p className="text-xs text-white/85">
            {data.meta.students_count >= data.meta.max_students
              ? `وصلت للحد الأقصى المسموح به (${data.meta.max_students} طالب).`
              : `متبقي ${data.meta.students_count >= data.meta.max_students ? 0 : data.meta.max_students - data.meta.students_count} مقعد متاح من أصل ${data.meta.max_students}.`}
          </p>
        </div>

        {!isQualified ? (
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs text-amber-900">
              <Award className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
              <span>
                لا يمكنك إضافة أو تعديل الطلاب قبل اعتماد مسار تأهيل المعلم من
                الإدارة.
              </span>
            </div>
            <Link
              href="/teacher/qualification"
              className="shrink-0 self-start rounded-full bg-white px-4 py-1.5 text-xs font-bold text-amber-900 ring-1 ring-amber-300 transition hover:bg-amber-100 sm:self-center"
            >
              مسار التأهيل
            </Link>
          </div>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E5EFED] bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-[#EEF4F3] p-5 sm:flex-row sm:items-center sm:justify-between">
          <form
            onSubmit={handleSearchSubmit}
            className="flex w-full max-w-sm items-center gap-2"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[#9CA3AF]"
                aria-hidden
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث باسم الطالب..."
                className="w-full rounded-full border border-[#D9E5E3] bg-[#FAFDFC] py-2 pr-10 pl-4 text-sm text-[#171717] outline-none transition focus:border-primary focus:bg-white"
              />
            </div>
          </form>

          <div className="inline-flex self-start rounded-full border border-[#D9E5E3] bg-[#FAFDFC] p-1 sm:self-auto">
            {(
              [
                { value: "", label: "الكل" },
                { value: "1", label: "نشط" },
                { value: "0", label: "موقوف" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleFilterChange(opt.value)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-bold transition",
                  statusFilter === opt.value
                    ? "bg-[#0F4C46] text-white shadow-xs"
                    : "text-[#4B5563] hover:text-[#0F4C46]",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <BookLoader label="جارٍ تحميل الطلاب" />
          </div>
        ) : data.items.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B7280]">
            لا يوجد طلاب مطابقون للبحث الحالي.
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-right">
                <thead>
                  <tr className="border-b border-[#E8F1EF] bg-[#F1F6F5] text-xs font-bold text-[#4B5563]">
                    <th className="px-5 py-3.5">اسم الطالب</th>
                    <th className="px-4 py-3.5">البريد الإلكتروني / الجوال</th>
                    <th className="px-4 py-3.5">المرحلة والإنجاز</th>
                    <th className="px-4 py-3.5 text-center">الحالة</th>
                    <th className="px-5 py-3.5 text-left">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F3] text-sm">
                  {data.items.map((student) => {
                    const isToggling = togglingSlug === student.slug;
                    return (
                      <tr
                        key={student.slug}
                        className="transition hover:bg-[#FAFDFC]"
                      >
                        <td className="px-5 py-4 font-bold text-[#171717]">
                          <Link
                            href={`/teacher/students/${student.slug}`}
                            className="hover:text-primary hover:underline"
                          >
                            {student.name}
                          </Link>
                        </td>

                        <td className="px-4 py-4 text-xs text-[#6B7280]">
                          <span dir="ltr" className="inline-block">
                            {student.email}
                            {student.full_phone
                              ? ` • ${student.full_phone}`
                              : ""}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-[#374151]">
                              {student.current_stage ?? "لم يبدأ بعد"}
                            </span>
                            <div className="flex max-w-[160px] items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5EFED]">
                                <div
                                  className="h-full rounded-full bg-primary"
                                  style={{
                                    width: `${Math.min(100, Math.max(0, student.progress_percentage))}%`,
                                  }}
                                />
                              </div>
                              <span className="text-[11px] font-bold text-primary">
                                {student.progress_percentage}%
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-center">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-bold",
                              student.is_active
                                ? "bg-emerald-100/80 text-emerald-700"
                                : "bg-rose-100/80 text-rose-700",
                            )}
                          >
                            {student.is_active ? "نشط" : "موقوف"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/teacher/students/${student.slug}`}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#D9E5E3] bg-[#F8FCFB] px-3 py-1.5 text-xs font-bold text-primary transition hover:border-primary hover:bg-[#E8F6F4]"
                            >
                              <Eye className="size-3.5" aria-hidden />
                              <span>متابعة</span>
                            </Link>

                            <button
                              type="button"
                              disabled={!isQualified}
                              onClick={() => {
                                setEditingStudent(student);
                                setModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#D9E5E3] bg-[#F8FCFB] px-3.5 py-1.5 text-xs font-bold text-[#0F4C46] transition hover:border-primary hover:bg-[#E8F6F4] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <span>تعديل</span>
                            </button>

                            <button
                              type="button"
                              disabled={!isQualified || isToggling}
                              onClick={() => void handleToggleStatus(student)}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50",
                                student.is_active
                                  ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                  : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
                              )}
                            >
                              {isToggling ? (
                                <BookLoader size="xs" showLabel={false} label="جارٍ تحديث الحالة" />
                              ) : null}
                              <span>
                                {student.is_active ? "إيقاف" : "تفعيل"}
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 p-4 md:hidden">
              {data.items.map((student) => {
                const isToggling = togglingSlug === student.slug;
                return (
                  <div
                    key={student.slug}
                    className="flex flex-col gap-3 rounded-2xl border border-[#E8F1EF] bg-[#FAFDFC] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-bold text-[#171717]">
                          {student.name}
                        </h2>
                        <p className="mt-0.5 text-xs text-[#6B7280]" dir="ltr">
                          {student.email}
                          {student.full_phone ? ` • ${student.full_phone}` : ""}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                          student.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700",
                        )}
                      >
                        {student.is_active ? (
                          <CheckCircle2 className="size-3" aria-hidden />
                        ) : null}
                        <span>{student.is_active ? "نشط" : "موقوف"}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#4B5563]">
                      <span>{student.current_stage ?? "لم يبدأ بعد"}</span>
                      <span className="font-bold text-primary">
                        {student.progress_percentage}%
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Link
                        href={`/teacher/students/${student.slug}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#D9E5E3] bg-white px-3 py-1.5 text-xs font-bold text-primary"
                      >
                        <Eye className="size-3.5" aria-hidden />
                        <span>متابعة</span>
                      </Link>
                      <button
                        type="button"
                        disabled={!isQualified}
                        onClick={() => {
                          setEditingStudent(student);
                          setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#D9E5E3] bg-white px-3 py-1.5 text-xs font-bold text-[#0F4C46] disabled:opacity-50"
                      >
                        <Edit3 className="size-3.5" aria-hidden />
                        <span>تعديل</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isQualified || isToggling}
                        onClick={() => void handleToggleStatus(student)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold disabled:opacity-50",
                          student.is_active
                            ? "border-rose-200 bg-rose-50 text-rose-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700",
                        )}
                      >
                        {isToggling ? (
                          <BookLoader size="xs" showLabel={false} label="جارٍ تحديث الحالة" />
                        ) : (
                          <Power className="size-3.5" aria-hidden />
                        )}
                        <span>{student.is_active ? "إيقاف" : "تفعيل"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {data.pagination.last_page > 1 ? (
          <div className="flex items-center justify-between border-t border-[#EEF4F3] px-5 py-4 text-xs font-semibold text-[#4B5563]">
            <span>
              صفحة {data.pagination.current_page} من {data.pagination.last_page}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={data.pagination.current_page <= 1 || isLoading}
                onClick={() =>
                  void loadPage(data.pagination.current_page - 1)
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#D5E3E0] px-3 py-1.5 disabled:opacity-40"
              >
                <ChevronRight className="size-3.5" aria-hidden />
                <span>السابق</span>
              </button>
              <button
                type="button"
                disabled={
                  data.pagination.current_page >= data.pagination.last_page ||
                  isLoading
                }
                onClick={() =>
                  void loadPage(data.pagination.current_page + 1)
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#D5E3E0] px-3 py-1.5 disabled:opacity-40"
              >
                <span>التالي</span>
                <ChevronLeft className="size-3.5" aria-hidden />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <TeacherStudentFormModal
        open={modalOpen}
        editingStudent={editingStudent}
        availableCourses={availableCourses}
        onClose={() => setModalOpen(false)}
        onSuccess={() => loadPage(data.pagination.current_page)}
      />
    </div>
  );
}
