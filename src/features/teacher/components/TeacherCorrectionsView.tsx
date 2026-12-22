"use client";

import {
  AlertCircle,
  Award,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Eye,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";

import { fetchTeacherCorrections } from "@/src/features/teacher/api/correctionsClient";
import {
  formatTeacherDateTime,
  getCorrectionStatusBadge,
  SUBMISSION_TYPE_LABELS,
  TEMPLATE_TYPE_LABELS,
} from "@/src/features/teacher/components/correctionLabels";
import TeacherFoundationLockedState from "@/src/features/teacher/components/TeacherFoundationLockedState";
import TeacherUnqualifiedState from "@/src/features/teacher/components/TeacherUnqualifiedState";
import type {
  TeacherCorrectionsListData,
  TeacherFoundationSummary,
  TeacherQualificationStatus,
} from "@/src/features/teacher/types";
import { cn } from "@/src/lib/utils";

type TeacherCorrectionsViewProps = {
  initialData: TeacherCorrectionsListData | null;
  qualificationStatus: TeacherQualificationStatus | null;
  foundationSummary?: TeacherFoundationSummary | null;
};

export default function TeacherCorrectionsView({
  initialData,
  qualificationStatus,
  foundationSummary,
}: TeacherCorrectionsViewProps) {
  const [data, setData] = useState<TeacherCorrectionsListData | null>(
    initialData,
  );
  const [search, setSearch] = useState("");
  const [submissionType, setSubmissionType] = useState("");
  const [templateType, setTemplateType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const isQualified =
    qualificationStatus === "accepted" || qualificationStatus === "approved";

  if (!isQualified) {
    return <TeacherUnqualifiedState sectionTitle="مراجعة التسليمات" />;
  }

  if (!data && foundationSummary && !foundationSummary.is_fully_activated) {
    return (
      <TeacherFoundationLockedState
        sectionTitle="مراجعة التسليمات"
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
          تعذر تحميل قائمة التسليمات
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          تأكد من اتصالك بالسيرفر وحاول تحديث الصفحة.
        </p>
      </div>
    );
  }

  async function loadPage(
    page = 1,
    nextSearch = search,
    nextSubmissionType = submissionType,
    nextTemplateType = templateType,
  ) {
    setIsLoading(true);
    const fresh = await fetchTeacherCorrections({
      page,
      search: nextSearch,
      submission_type: nextSubmissionType,
      template_type: nextTemplateType,
    });
    setIsLoading(false);

    if (!fresh) {
      toast.error("تعذر تحديث قائمة التسليمات");
      return;
    }

    setData(fresh);
  }

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    void loadPage(1, search, submissionType, templateType);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
            <ClipboardCheck className="size-3.5" aria-hidden />
            <span>مراجعة التسليمات والتصحيح</span>
          </span>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            تسليمات الطلاب ({data.pagination.total})
          </h1>
          <p className="mt-1 text-sm text-white/85">
            راجع تسليمات طلابك في التقويمات والمهام الأدائية واعتمد التصحيح
            مباشرة.
          </p>
        </div>

        {!isQualified ? (
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs text-amber-900">
              <Award
                className="mt-0.5 size-4 shrink-0 text-amber-600"
                aria-hidden
              />
              <span>
                لا يمكنك اعتماد تصحيح التسليمات قبل اعتماد مسار تأهيل المعلم من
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
        <div className="flex flex-col gap-3 border-b border-[#EEF4F3] p-5 lg:flex-row lg:items-center lg:justify-between">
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
                placeholder="بحث باسم الطالب أو المهمة..."
                className="w-full rounded-full border border-[#D9E5E3] bg-[#FAFDFC] py-2 pr-10 pl-4 text-sm text-[#171717] outline-none transition focus:border-primary focus:bg-white"
              />
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={submissionType}
              onChange={(e) => {
                const next = e.target.value;
                setSubmissionType(next);
                void loadPage(1, search, next, templateType);
              }}
              aria-label="تصفية حسب نوع التسليم"
              className="rounded-full border border-[#D9E5E3] bg-[#FAFDFC] px-4 py-2 text-xs font-bold text-[#374151] outline-none focus:border-primary"
            >
              <option value="">كل التصنيفات</option>
              <option value="assessment">تقويم</option>
              <option value="performance_task">مهمة أدائية</option>
              <option value="final_assessment">تقويم نهائي</option>
            </select>

            <select
              value={templateType}
              onChange={(e) => {
                const next = e.target.value;
                setTemplateType(next);
                void loadPage(1, search, submissionType, next);
              }}
              aria-label="تصفية حسب قالب التسليم"
              className="rounded-full border border-[#D9E5E3] bg-[#FAFDFC] px-4 py-2 text-xs font-bold text-[#374151] outline-none focus:border-primary"
            >
              <option value="">كل القوالب</option>
              <option value="mcq">اختيار من متعدد</option>
              <option value="essay">سؤال مقالي</option>
              <option value="text">نص</option>
              <option value="image">صورة</option>
              <option value="audio">صوت</option>
              <option value="file">ملف</option>
              <option value="video">فيديو</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <BookLoader label="جارٍ تحميل التسليمات" />
          </div>
        ) : data.items.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B7280]">
            لا توجد تسليمات مطابقة للتصفية الحالية.
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-right">
                <thead>
                  <tr className="border-b border-[#E8F1EF] bg-[#F1F6F5] text-xs font-bold text-[#4B5563]">
                    <th className="px-5 py-3.5">الطالب</th>
                    <th className="px-4 py-3.5">المهمة / المرحلة</th>
                    <th className="px-4 py-3.5">النوع</th>
                    <th className="px-4 py-3.5 text-center">النتيجة</th>
                    <th className="px-4 py-3.5 text-center">الحالة</th>
                    <th className="px-5 py-3.5 text-right">الإجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F3] text-sm">
                  {data.items.map((item) => {
                    const badge = getCorrectionStatusBadge(
                      item.needs_review,
                      item.passed,
                      item.status,
                    );
                    const submittedLabel = formatTeacherDateTime(
                      item.submitted_at,
                    );

                    return (
                      <tr
                        key={item.slug}
                        className="transition hover:bg-[#FAFDFC]"
                      >
                        <td className="px-5 py-4">
                          <p className="font-bold text-[#171717]">
                            {item.student?.name ?? "طالب"}
                          </p>
                          {submittedLabel ? (
                            <p className="mt-0.5 text-[11px] text-[#6B7280]">
                              {submittedLabel}
                            </p>
                          ) : null}
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-semibold text-[#171717]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6B7280]">
                            {[item.stage_title, item.course?.title]
                              .filter(Boolean)
                              .join(" • ") || "—"}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-xs">
                          <span className="inline-block rounded-full bg-[#F1F8F7] px-2.5 py-0.5 font-bold text-primary">
                            {SUBMISSION_TYPE_LABELS[item.submission_type] ??
                              item.submission_type}
                          </span>
                          <span className="mt-1 block text-[11px] text-[#6B7280]">
                            {TEMPLATE_TYPE_LABELS[item.template_type] ??
                              item.template_type}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-center text-xs font-bold text-[#171717]">
                          {item.score}%
                          <span className="block text-[11px] font-normal text-[#6B7280]">
                            ({item.correct_answers}/{item.total_questions})
                          </span>
                        </td>

                        <td className="px-4 py-4 text-center">
                          <span
                            className={cn(
                              "inline-flex rounded-full px-3 py-1 text-xs font-bold",
                              badge.pill,
                            )}
                          >
                            {item.status_label}
                          </span>
                          {item.reviewed_by_name ? (
                            <span className="mt-1 block text-[11px] text-[#6B7280]">
                              بواسطة: {item.reviewed_by_name}
                            </span>
                          ) : null}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <Link
                            href={`/teacher/corrections/${item.slug}`}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition",
                              badge.isPending
                                ? "bg-primary text-white hover:bg-primary/90"
                                : "border border-[#D9E5E3] bg-[#F8FCFB] text-[#0F4C46] hover:border-primary hover:bg-[#E8F6F4]",
                            )}
                          >
                            <Eye className="size-3.5" aria-hidden />
                            <span>
                              {badge.isPending ? "مراجعة وتصحيح" : "عرض"}
                            </span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 p-4 md:hidden">
              {data.items.map((item) => {
                const badge = getCorrectionStatusBadge(
                  item.needs_review,
                  item.passed,
                  item.status,
                );
                return (
                  <div
                    key={item.slug}
                    className="flex flex-col gap-2.5 rounded-2xl border border-[#E8F1EF] bg-[#FAFDFC] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#171717]">
                          {item.student?.name ?? "طالب"}
                        </p>
                        <p className="text-xs font-semibold text-[#4B5563]">
                          {item.title}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                          badge.pill,
                        )}
                      >
                        {item.status_label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6B7280]">
                      <span>
                        {SUBMISSION_TYPE_LABELS[item.submission_type] ??
                          item.submission_type}
                      </span>
                      <span>•</span>
                      <span>
                        {TEMPLATE_TYPE_LABELS[item.template_type] ??
                          item.template_type}
                      </span>
                      <span>•</span>
                      <span className="font-bold text-[#171717]">
                        {item.score}%
                      </span>
                    </div>

                    <Link
                      href={`/teacher/corrections/${item.slug}`}
                      className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white"
                    >
                      <Eye className="size-3.5" aria-hidden />
                      <span>{badge.isPending ? "مراجعة وتصحيح" : "عرض"}</span>
                    </Link>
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
    </div>
  );
}
