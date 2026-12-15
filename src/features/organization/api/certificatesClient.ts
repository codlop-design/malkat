import axios from "axios";

import { ORGANIZATION_API_ENDPOINTS } from "@/src/constants/api";
import { apiClient } from "@/src/lib/apiClient";
import type { OrganizationCertificatesParams, OrganizationCertificatesResponse } from "../types/certificates";

export async function getOrganizationCertificates(
  params: OrganizationCertificatesParams = {},
  signal?: AbortSignal,
): Promise<OrganizationCertificatesResponse> {
  const response = await apiClient.get<OrganizationCertificatesResponse>(
    ORGANIZATION_API_ENDPOINTS.certificates,
    {
      params: {
        ...params,
        page: params.page ?? 1,
        per_page: params.per_page ?? 15,
        search: params.search?.trim() || undefined,
        student_slug: params.student_slug || undefined,
        teacher_slug: params.teacher_slug || undefined,
        course_slug: params.course_slug || undefined,
      },
      signal,
    },
  );

  if (!response.data.success || !Array.isArray(response.data.data) || !response.data.pagination) {
    throw new Error(response.data.message || "استجابة شهادات الطلاب غير مكتملة.");
  }

  return response.data;
}

export function getOrganizationCertificatesError(error: unknown): {
  kind: "unauthorized" | "forbidden" | "error";
  message: string;
} {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return { kind: "unauthorized", message: "انتهت جلسة الدخول. سجّل الدخول مرة أخرى لمتابعة الشهادات." };
    }
    if (error.response?.status === 403) {
      return { kind: "forbidden", message: "لا تملك صلاحية الوصول إلى شهادات طلاب هذه الجهة." };
    }
  }

  return {
    kind: "error",
    message: error instanceof Error ? error.message : "تعذر تحميل شهادات الطلاب. حاول مرة أخرى.",
  };
}
