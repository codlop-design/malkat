"use client";

import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Eye,
  LockKeyhole,
  Search,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import BookLoader from "@/src/components/BookLoader";
import SearchableSelect from "@/src/components/SearchableSelect";
import {
  getOrganizationTeacherFoundationCorrections,
  getOrganizationTeacherFoundationError,
} from "@/src/features/organization/api/teacherFoundationClient";
import {
  getOrganizationCourses,
  getOrganizationTeachers,
} from "@/src/features/organization/api/teachersClient";
import type { OrganizationTeacherFoundationCorrectionsResponse } from "@/src/features/organization/types/teacherFoundation";
import type {
  OrganizationCourse,
  OrganizationTeacher,
} from "@/src/features/organization/types/teachers";
import { formatTeacherDateTime } from "@/src/features/teacher/components/correctionLabels";

const PAGE_SIZE = 15;
const inputClass =
  "h-12 w-full rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] px-3 text-right text-sm text-[#181d1c] outline-none transition focus:border-[#00655c] focus:ring-2 focus:ring-[#00655c]/15 disabled:cursor-not-allowed disabled:opacity-60";

type LoadState =
  | { status: "loading" }
  | {
      status: "success";
      data: OrganizationTeacherFoundationCorrectionsResponse;
      key: string;
    }
  | { status: "error"; message: string; code?: number; key: string };

type LookupsState =
  | { status: "loading" }
  | {
      status: "success";
      teachers: OrganizationTeacher[];
      courses: OrganizationCourse[];
      key: string;
    }
  | { status: "error"; message: string; key: string };

function currentFilters(params: URLSearchParams) {
  const rawPage = Number(params.get("page") || 1);
  const rawStatus = params.get("status");
  return {
    teacher_slug: params.get("teacher_slug") || "",
    course_slug: params.get("course_slug") || "",
    search: params.get("search") || "",
    status: (rawStatus === "pending" ||
    rawStatus === "passed" ||
    rawStatus === "failed"
      ? rawStatus
      : "") as "" | "pending" | "passed" | "failed",
    page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
  };
}

async function loadAllTeachers(signal: AbortSignal) {
  const first = await getOrganizationTeachers({ page: 1, per_page: 100 }, signal);
  if (!first.success || !Array.isArray(first.data)) {
    throw new Error(first.message || "تعذر تحميل المعلمين.");
  }
  const remaining = await Promise.all(
    Array.from(
      { length: Math.max(0, first.pagination.last_page - 1) },
      (_, i) => getOrganizationTeachers({ page: i + 2, per_page: 100 }, signal),
    ),
  );
  return [
    ...first.data,
    ...remaining.flatMap((page) => (page.success ? page.data : [])),
  ];
}

function statusColor(status: string) {
  if (status === "passed" || status === "accepted") {
    return "bg-[#d3f7e9] text-[#006b4f]";
  }
  if (status === "pending") {
    return "bg-[#ffe8c2] text-[#522e00]";
  }
  return "bg-[#fde8e6] text-[#a23e36]";
}

export default function OrganizationTeacherFoundationCorrectionsPage({
  organizationName,
}: {
  organizationName: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const filters = useMemo(
    () => currentFilters(new URLSearchParams(queryString)),
    [queryString],
  );
  const [searchInput, setSearchInput] = useState(filters.search);
  const [list, setList] = useState<LoadState>({ status: "loading" });
  const [pendingCount, setPendingCount] = useState<number | null | "error">(
    null,
  );
  const [lookups, setLookups] = useState<LookupsState>({ status: "loading" });
  const [retry, setRetry] = useState(0);

  const listKey = `${filters.teacher_slug}|${filters.course_slug}|${filters.search}|${filters.status}|${filters.page}|${retry}`;
  const lookupKey = String(retry);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.all([
      loadAllTeachers(controller.signal),
      getOrganizationCourses(controller.signal),
    ])
      .then(([teachers, coursesRes]) => {
        if (!controller.signal.aborted) {
          setLookups({
            status: "success",
            teachers,
            courses: coursesRes.data ?? [],
            key: lookupKey,
          });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLookups({
            status: "error",
            message: getOrganizationTeacherFoundationError(
              error,
              "تعذر تحميل فلاتر المعلمين والبرامج.",
            ).message,
            key: lookupKey,
          });
        }
      });
    return () => controller.abort();
  }, [lookupKey]);

  useEffect(() => {
    const controller = new AbortController();
    void getOrganizationTeacherFoundationCorrections(
      {
        page: filters.page,
        per_page: PAGE_SIZE,
        search: filters.search || undefined,
        teacher_slug: filters.teacher_slug || undefined,
        course_slug: filters.course_slug || undefined,
        status: filters.status || undefined,
      },
      controller.signal,
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setList({ status: "success", data, key: listKey });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          const err = getOrganizationTeacherFoundationError(
            error,
            "تعذر تحميل تسليمات تأسيس المعلمين.",
          );
          setList({
            status: "error",
            message: err.message,
            code: err.status,
            key: listKey,
          });
        }
      });
    return () => controller.abort();
  }, [
    filters.course_slug,
    filters.page,
    filters.search,
    filters.status,
    filters.teacher_slug,
    listKey,
  ]);

  useEffect(() => {
    const controller = new AbortController();
    void getOrganizationTeacherFoundationCorrections(
      { page: 1, per_page: 1, status: "pending" },
      controller.signal,
    )
      .then((res) => {
        if (!controller.signal.aborted) {
          setPendingCount(res.pagination.total ?? 0);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setPendingCount("error");
      });
    return () => controller.abort();
  }, [retry]);

  const updateQuery = useCallback(
    (patch: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined || value === "") next.delete(key);
        else next.set(key, String(value));
      }
      if (!("page" in patch)) next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const isLoading = list.status === "loading" || list.key !== listKey;
  const activeData =
    list.status === "success" && list.key === listKey ? list.data : null;
  const activeError =
    list.status === "error" && list.key === listKey ? list : null;
  const teachers =
    lookups.status === "success" && lookups.key === lookupKey
      ? lookups.teachers
      : [];
  const courses =
    lookups.status === "success" && lookups.key === lookupKey
      ? lookups.courses
      : [];

  return (
    <div className="space-y-6 text-right text-[#181d1c]" dir="rtl">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold leading-tight text-white sm:text-3xl">
            تسليمات المعلمين
          </h1>
          <p className="text-sm text-white/85">
            تظهر التسليمات المنتظرة للمراجعة أولًا · {organizationName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {pendingCount === null ? (
            <span
              className="h-8 w-36 animate-pulse rounded-full bg-white/20"
              aria-label="جارٍ تحميل عدد التسليمات"
            />
          ) : pendingCount === "error" ? (
            <span className="rounded-full bg-white/15 px-4 py-1.5 text-sm text-white/90">
              تعذر تحميل عدد التسليمات
            </span>
          ) : (
            <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#0F4C46]">
              {pendingCount} بانتظار التصحيح
            </span>
          )}
          <Link
            href="/organization/teacher-qualifications"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/25"
          >
            <span>متابعة تأهيل المعلمين</span>
          </Link>
        </div>
      </header>

      <section className="rounded-3xl border border-[#bdc9c6] bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#69726f]"
              aria-hidden
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  updateQuery({ search: searchInput.trim() || undefined });
                }
              }}
              placeholder="ابحث بالعنوان أو اسم المعلم..."
              className={`${inputClass} pr-9`}
            />
          </div>

          <SearchableSelect
            value={filters.teacher_slug}
            onChange={(value) => updateQuery({ teacher_slug: value || undefined })}
            options={teachers.map((t) => ({
              value: t.slug,
              label: t.name,
            }))}
            allLabel="كل المعلمين"
            searchPlaceholder="ابحث عن معلم..."
          />

          <div className="relative">
            <select
              value={filters.course_slug}
              onChange={(e) =>
                updateQuery({ course_slug: e.target.value || undefined })
              }
              className={`${inputClass} appearance-none pl-10`}
            >
              <option value="">كل البرامج</option>
              {courses.map((course) => (
                <option key={course.slug} value={course.slug}>
                  {course.title}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#53605d]"
              aria-hidden
            />
          </div>

          <div className="relative">
            <select
              value={filters.status}
              onChange={(e) =>
                updateQuery({ status: e.target.value || undefined })
              }
              className={`${inputClass} appearance-none pl-10`}
            >
              <option value="">كل الحالات</option>
              <option value="pending">بانتظار التصحيح</option>
              <option value="passed">ناجح / مقبول</option>
              <option value="failed">راسب / مرفوض</option>
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#53605d]"
              aria-hidden
            />
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-3xl border border-[#bdc9c6] bg-white">
          <BookLoader label="جارٍ تحميل التسليمات..." />
        </div>
      ) : activeError ? (
        <div className="rounded-3xl border border-[#e3b1ab] bg-[#fff4f2] p-8 text-center">
          {activeError.code === 403 ? (
            <LockKeyhole className="mx-auto size-10 text-[#9c382a]" aria-hidden />
          ) : (
            <AlertCircle className="mx-auto size-10 text-[#9c382a]" aria-hidden />
          )}
          <h2 className="mt-3 text-lg font-bold text-[#9c382a]">
            {activeError.message}
          </h2>
          <button
            type="button"
            onClick={() => setRetry((n) => n + 1)}
            className="mt-4 rounded-xl bg-[#00655c] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#00524a]"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : !activeData || activeData.data.length === 0 ? (
        <div className="rounded-3xl border border-[#bdc9c6] bg-white p-10 text-center">
          <ClipboardCheck
            className="mx-auto size-10 text-[#69726f]"
            aria-hidden
          />
          <h2 className="mt-3 text-lg font-bold text-[#181d1c]">
            لا توجد تسليمات مطابقة
          </h2>
          <p className="mt-1 text-sm text-[#53605d]">
            لم يرسل المعلمون محاولات اختبارات في مسار التأسيس ضمن الفلاتر
            المحددة.
          </p>
        </div>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-[#bdc9c6] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-right text-sm">
              <thead className="whitespace-nowrap border-b border-[#d8e2df] bg-[#f4f8f6] text-xs font-bold text-[#3e4946]">
                <tr>
                  <th className="px-4 py-2.5">الاختبار</th>
                  <th className="px-4 py-2.5">المعلم</th>
                  <th className="px-4 py-2.5">البرنامج / المرحلة</th>
                  <th className="px-4 py-2.5">تاريخ التسليم</th>
                  <th className="px-4 py-2.5">الدرجة</th>
                  <th className="px-4 py-2.5">الحالة</th>
                  <th className="px-4 py-2.5">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f0]">
                {activeData.data.map((item) => {
                  const detailHref = queryString
                    ? `/organization/teacher-foundation/corrections/${encodeURIComponent(item.slug)}?${queryString}`
                    : `/organization/teacher-foundation/corrections/${encodeURIComponent(item.slug)}`;

                  return (
                    <tr key={item.slug} className="hover:bg-[#f9fcfb]">
                      <td className="px-4 py-2.5 font-bold text-[#181d1c]">
                        {item.title || item.quiz_title || "اختبار التأسيس"}
                      </td>
                      <td className="px-4 py-2.5">
                        {item.teacher ? (
                          <Link
                            href={`/organization/teacher-qualifications/${encodeURIComponent(item.teacher.slug)}`}
                            className="font-semibold text-[#00655c] hover:underline"
                          >
                            {item.teacher.name}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-[#3e4946]">
                        <div>{item.course?.title ?? "—"}</div>
                        {item.stage?.title ? (
                          <div className="text-[#69726f]">
                            {item.stage.title}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-2.5 text-xs whitespace-nowrap text-[#3e4946]">
                        {item.submitted_at
                          ? formatTeacherDateTime(item.submitted_at)
                          : "—"}
                      </td>
                      <td className="px-4 py-2.5 font-semibold whitespace-nowrap">
                        {item.score != null ? `${item.score}%` : "—"}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${statusColor(item.status)}`}
                        >
                          {item.status_label}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <Link
                          href={detailHref}
                          className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl bg-[#00655c] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#00524a]"
                        >
                          <Eye className="size-3.5" aria-hidden />
                          <span>
                            {item.needs_review ? "تصحيح" : "عرض التفاصيل"}
                          </span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {activeData.pagination.last_page > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2f0] px-5 py-4 text-xs text-[#53605d]">
              <span>
                صفحة {activeData.pagination.current_page} من{" "}
                {activeData.pagination.last_page} (إجمالي{" "}
                {activeData.pagination.total})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeData.pagination.current_page <= 1}
                  onClick={() =>
                    updateQuery({ page: activeData.pagination.current_page - 1 })
                  }
                  className="inline-flex size-9 items-center justify-center rounded-xl border border-[#bdc9c6] bg-white disabled:opacity-40"
                  aria-label="الصفحة السابقة"
                >
                  <ChevronRight className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  disabled={
                    activeData.pagination.current_page >=
                    activeData.pagination.last_page
                  }
                  onClick={() =>
                    updateQuery({ page: activeData.pagination.current_page + 1 })
                  }
                  className="inline-flex size-9 items-center justify-center rounded-xl border border-[#bdc9c6] bg-white disabled:opacity-40"
                  aria-label="الصفحة التالية"
                >
                  <ChevronLeft className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}
