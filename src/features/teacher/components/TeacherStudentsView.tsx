"use client";

import {
  AlertCircle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  LockKeyhole,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";

import type { OrganizationStudentStagesData } from "@/src/features/organization/types/progress";
import {
  fetchTeacherStudents,
  getTeacherStudentStages,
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

function stageStatusBadge(status: string) {
  switch (status) {
    case "completed":
      return { label: "مكتملة", className: "bg-[#d3f7e8] text-[#006b4f]" };
    case "in_progress":
    case "active":
      return { label: "قيد التقدم", className: "bg-[#d9f2ee] text-[#00655c]" };
    case "pending":
      return { label: "قيد المراجعة", className: "bg-[#ffe8c2] text-[#8f5400]" };
    case "rejected":
      return { label: "مرفوضة", className: "bg-[#fde8e6] text-[#a23e36]" };
    case "locked":
      return { label: "مغلقة", className: "bg-[#edf1ef] text-[#66716e]" };
    default:
      return { label: status, className: "bg-[#edf1ef] text-[#66716e]" };
  }
}

function examTypeLabel(type: string) {
  switch (type) {
    case "performance_task":
      return "مهمة أدائية";
    case "assessment":
      return "تقويم";
    case "lesson_quiz":
      return "اختبار درس";
    case "content_quiz":
      return "اختبار محتوى";
    case "stage_exam":
      return "اختبار مرحلة";
    case "final_exam":
      return "الاختبار النهائي";
    default:
      return type;
  }
}

function examSortOrder(exam: { type: string; category?: string | null }) {
  if (exam.type === "lesson_quiz" || exam.type === "content_quiz") return 0;
  if (exam.category === "performance_task" || exam.type === "performance_task") return 1;
  return 2;
}

function examStatusBadge(status: string) {
  switch (status) {
    case "passed":
      return { label: "ناجح", className: "bg-[#d3f7e8] text-[#006b4f]" };
    case "failed":
    case "rejected":
      return { label: "راسب / مرفوض", className: "bg-[#fde8e6] text-[#a23e36]" };
    case "pending":
      return { label: "قيد المراجعة", className: "bg-[#ffe8c2] text-[#8f5400]" };
    case "not_started":
      return { label: "لم يبدأ", className: "bg-[#edf1ef] text-[#66716e]" };
    default:
      return { label: status, className: "bg-[#edf1ef] text-[#66716e]" };
  }
}

function TeacherStudentStagesInlineContent({
  studentSlug,
}: {
  studentSlug: string;
}) {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "success"; data: OrganizationStudentStagesData }
    | { status: "error"; message: string }
  >({ status: "loading" });
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>({});
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void getTeacherStudentStages(studentSlug, controller.signal)
      .then((stagesData) => {
        if (!controller.signal.aborted) {
          setState({ status: "success", data: stagesData });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "تعذر تحميل مراحل الطالب.",
          });
        }
      });
    return () => controller.abort();
  }, [retry, studentSlug]);

  if (state.status === "loading") {
    return (
      <div className="flex min-h-36 items-center justify-center">
        <BookLoader label="جارٍ تحميل مراحل الطالب" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div
        role="alert"
        className="flex min-h-36 flex-col items-center justify-center gap-3 text-center"
      >
        <AlertCircle className="size-8 text-[#a23e36]" aria-hidden />
        <p className="max-w-md text-sm text-[#8b3830]">{state.message}</p>
        <button
          type="button"
          onClick={() => {
            setState({ status: "loading" });
            setRetry((n) => n + 1);
          }}
          className="rounded-lg border border-[#bdc9c6] bg-white px-4 py-2 text-xs font-semibold text-[#00655c]"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  if (state.data.courses.length === 0) {
    return (
      <div className="rounded-xl border border-[#dce6e2] bg-white p-6 text-center text-sm text-[#687371]">
        لا توجد برامج مسجلة لهذا الطالب.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {state.data.courses.map((course) => (
        <div
          key={course.slug}
          className="space-y-3 rounded-2xl border border-[#d7e1de] bg-white p-4 sm:p-5"
        >
          <h3 className="text-base font-bold text-[#181d1c]">{course.title}</h3>
          <div className="space-y-3">
            {course.stages.map((stage) => {
              const stageKey = `${course.slug}-${stage.stage_number}-${stage.stage_id ?? "final"}`;
              const isStageOpen = Boolean(expandedStages[stageKey]);
              const stageBadge = stageStatusBadge(stage.status);
              return (
                <div
                  key={stageKey}
                  className="overflow-hidden rounded-xl border border-[#e3ebe8] bg-[#fafcfb]"
                >
                  <button
                    type="button"
                    aria-expanded={isStageOpen}
                    onClick={() =>
                      setExpandedStages((prev) => ({
                        ...prev,
                        [stageKey]: !prev[stageKey],
                      }))
                    }
                    className="flex w-full flex-wrap items-center justify-between gap-2 p-3.5 text-right transition hover:bg-[#f0f5f2]"
                  >
                    <div className="flex items-center gap-2">
                      {stage.status === "locked" ? (
                        <LockKeyhole
                          size={15}
                          className="text-[#66716e]"
                          aria-hidden
                        />
                      ) : null}
                      <span className="text-sm font-bold text-[#181d1c]">
                        {stage.is_final_stage
                          ? stage.title
                          : `${stage.stage_number}. ${stage.title}`}
                      </span>
                      <span className="text-xs font-normal text-[#687371]">
                        ({stage.exams.length}{" "}
                        {stage.exams.length === 1 ? "اختبار" : "اختبارات"})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${stageBadge.className}`}
                      >
                        {stageBadge.label}
                      </span>
                      <ChevronDown
                        size={16}
                        aria-hidden
                        className={`text-[#53605d] transition-transform duration-200 ${
                          isStageOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </button>

                  {isStageOpen ? (
                    <div className="space-y-2 border-t border-[#e8efec] bg-white p-3">
                      {stage.exams.length === 0 ? (
                        <p className="py-1 text-center text-xs text-[#687371]">
                          لا توجد اختبارات في هذه المرحلة.
                        </p>
                      ) : (
                        [...stage.exams]
                          .sort((a, b) => examSortOrder(a) - examSortOrder(b))
                          .map((exam) => {
                            const eBadge = examStatusBadge(exam.status);
                            return (
                              <div
                                key={`${exam.type}-${exam.quiz_id}`}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#e8efec] bg-[#fafcfb] px-3 py-2 text-xs"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-[#181d1c]">
                                    {examTypeLabel(exam.type)}
                                  </span>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${eBadge.className}`}
                                  >
                                    {eBadge.label}
                                  </span>
                                  {exam.score !== null ? (
                                    <span className="font-bold text-[#00655c]">
                                      الدرجة: {exam.score}%
                                    </span>
                                  ) : null}
                                </div>
                                {exam.attempt_slug ? (
                                  <Link
                                    href={`/teacher/corrections/${encodeURIComponent(exam.attempt_slug)}`}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] px-2.5 py-1 text-[11px] font-semibold text-[#00655c] hover:bg-[#e4efec]"
                                  >
                                    <Eye size={12} aria-hidden />
                                    <span>عرض التسليم</span>
                                  </Link>
                                ) : null}
                              </div>
                            );
                          })
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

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
  const [expandedStudents, setExpandedStudents] = useState<Record<string, boolean>>({});

  function toggleStudentStages(studentSlug: string) {
    setExpandedStudents((prev) => ({
      ...prev,
      [studentSlug]: !prev[studentSlug],
    }));
  }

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
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-right">
                <thead>
                  <tr className="whitespace-nowrap border-b border-[#E8F1EF] bg-[#F1F6F5] text-xs font-bold text-[#4B5563]">
                    <th className="px-5 py-3.5">اسم الطالب</th>
                    <th className="px-4 py-2.5">البريد الإلكتروني / الجوال</th>
                    <th className="px-4 py-2.5">المرحلة والإنجاز</th>
                    <th className="px-4 py-2.5 text-center">الحالة</th>
                    <th className="px-5 py-3.5 text-left">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F3] text-sm">
                  {data.items.map((student) => {
                    const isToggling = togglingSlug === student.slug;
                    const isStagesExpanded = Boolean(expandedStudents[student.slug]);
                    return (
                      <Fragment key={student.slug}>
                        <tr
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

                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              aria-expanded={isStagesExpanded}
                              onClick={() => toggleStudentStages(student.slug)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9E5E3] bg-[#F8FCFB] px-3 py-1.5 text-xs font-bold text-[#0F4C46] transition hover:border-primary hover:bg-[#E8F6F4]"
                            >
                              <span>{isStagesExpanded ? "إخفاء المراحل" : "عرض المراحل"}</span>
                              <ChevronDown
                                className={cn(
                                  "size-3.5 transition-transform duration-200",
                                  isStagesExpanded && "rotate-180",
                                )}
                                aria-hidden
                              />
                            </button>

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
                      {isStagesExpanded ? (
                        <tr className="bg-[#f7faf9]">
                          <td colSpan={5} className="px-5 py-4">
                            <TeacherStudentStagesInlineContent studentSlug={student.slug} />
                          </td>
                        </tr>
                      ) : null}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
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
