import "server-only";

import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type {
  TeacherPagination,
  TeacherStudentItem,
  TeacherStudentsListData,
} from "@/src/features/teacher/types";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";

type StudentsListApiResponse = {
  success?: boolean;
  message?: string;
  meta?: {
    students_count?: number;
    max_students?: number;
  };
  data?: TeacherStudentItem[];
  pagination?: TeacherPagination;
};

type StudentDetailApiResponse = {
  success?: boolean;
  message?: string;
  data?: TeacherStudentItem;
};

export async function getTeacherStudents(params?: {
  page?: number;
  search?: string;
  course_slug?: string;
  is_active?: string;
}): Promise<TeacherStudentsListData | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl) {
    return null;
  }

  const query = new URLSearchParams();
  if (params?.page && params.page > 1) {
    query.set("page", String(params.page));
  }
  if (params?.search?.trim()) {
    query.set("search", params.search.trim());
  }
  if (params?.course_slug?.trim()) {
    query.set("course_slug", params.course_slug.trim());
  }
  if (params?.is_active === "0" || params?.is_active === "1") {
    query.set("is_active", params.is_active);
  }

  const qs = query.toString();
  const url = `${baseUrl}${TEACHER_API_ENDPOINTS.students}${qs ? `?${qs}` : ""}`;

  try {
    const fetchOptions = await getServerApiFetchOptions(0);
    const response = await fetch(url, {
      ...fetchOptions,
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as StudentsListApiResponse;
    if (!json.success || !Array.isArray(json.data)) {
      return null;
    }

    return {
      items: json.data,
      meta: {
        students_count: json.meta?.students_count ?? json.data.length,
        max_students: json.meta?.max_students ?? 25,
      },
      pagination: json.pagination ?? {
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: json.data.length,
        from: json.data.length > 0 ? 1 : null,
        to: json.data.length > 0 ? json.data.length : null,
      },
    };
  } catch {
    return null;
  }
}

export async function getTeacherStudentDetail(
  studentSlug: string,
): Promise<TeacherStudentItem | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl || !studentSlug) {
    return null;
  }

  try {
    const fetchOptions = await getServerApiFetchOptions(0);
    const response = await fetch(
      `${baseUrl}${TEACHER_API_ENDPOINTS.studentBySlug(studentSlug)}`,
      {
        ...fetchOptions,
        cache: "no-store",
      },
    );

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as StudentDetailApiResponse;
    if (!json.success || !json.data) {
      return null;
    }

    return json.data;
  } catch {
    return null;
  }
}
