import "server-only";

import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type {
  TeacherCorrectionItem,
  TeacherCorrectionsListData,
  TeacherPagination,
} from "@/src/features/teacher/types";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";

type CorrectionsListApiResponse = {
  success?: boolean;
  message?: string;
  data?: TeacherCorrectionItem[];
  pagination?: TeacherPagination;
};

type CorrectionDetailApiResponse = {
  success?: boolean;
  message?: string;
  data?: TeacherCorrectionItem;
};

export async function getTeacherCorrections(params?: {
  page?: number;
  search?: string;
  status?: string;
  submission_type?: string;
  template_type?: string;
  student_slug?: string;
  course_slug?: string;
}): Promise<TeacherCorrectionsListData | null> {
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
  if (params?.status?.trim()) {
    query.set("status", params.status.trim());
  }
  if (params?.submission_type?.trim()) {
    query.set("submission_type", params.submission_type.trim());
  }
  if (params?.template_type?.trim()) {
    query.set("template_type", params.template_type.trim());
  }
  if (params?.student_slug?.trim()) {
    query.set("student_slug", params.student_slug.trim());
  }
  if (params?.course_slug?.trim()) {
    query.set("course_slug", params.course_slug.trim());
  }

  const qs = query.toString();
  const url = `${baseUrl}${TEACHER_API_ENDPOINTS.corrections}${qs ? `?${qs}` : ""}`;

  try {
    const fetchOptions = await getServerApiFetchOptions(0);
    const response = await fetch(url, {
      ...fetchOptions,
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as CorrectionsListApiResponse;
    if (!json.success || !Array.isArray(json.data)) {
      return null;
    }

    return {
      items: json.data,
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

export async function getTeacherCorrectionDetail(
  correctionSlug: string,
): Promise<TeacherCorrectionItem | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl || !correctionSlug) {
    return null;
  }

  try {
    const fetchOptions = await getServerApiFetchOptions(0);
    const response = await fetch(
      `${baseUrl}${TEACHER_API_ENDPOINTS.correctionBySlug(correctionSlug)}`,
      {
        ...fetchOptions,
        cache: "no-store",
      },
    );

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as CorrectionDetailApiResponse;
    if (!json.success || !json.data) {
      return null;
    }

    return json.data;
  } catch {
    return null;
  }
}
