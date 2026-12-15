import axios from "axios";

import { ORGANIZATION_API_ENDPOINTS } from "@/src/constants/api";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";
import type {
  OrganizationStudentMutationResponse,
  OrganizationStudentPayload,
  OrganizationStudentsListParams,
  OrganizationStudentsListResponse,
  OrganizationStudentUpdatePayload,
} from "../types/progress";

export async function getOrganizationStudents(
  params: OrganizationStudentsListParams,
  signal?: AbortSignal,
): Promise<OrganizationStudentsListResponse> {
  const response = await apiClient.get<OrganizationStudentsListResponse>(
    ORGANIZATION_API_ENDPOINTS.students,
    {
      params: {
        ...params,
        search: params.search?.trim() || undefined,
        teacher_slug: params.teacher_slug || undefined,
      },
      signal,
    },
  );
  return response.data;
}

export async function createOrganizationStudent(
  payload: OrganizationStudentPayload,
): Promise<OrganizationStudentMutationResponse> {
  await ensureCsrfCookie();
  const response = await apiClient.post<OrganizationStudentMutationResponse>(
    ORGANIZATION_API_ENDPOINTS.students,
    payload,
  );
  return response.data;
}

export async function updateOrganizationStudent(
  studentSlug: string,
  payload: OrganizationStudentUpdatePayload,
): Promise<OrganizationStudentMutationResponse> {
  await ensureCsrfCookie();
  const response = await apiClient.post<OrganizationStudentMutationResponse>(
    ORGANIZATION_API_ENDPOINTS.studentBySlug(studentSlug),
    payload,
  );
  return response.data;
}

export async function toggleOrganizationStudentStatus(
  studentSlug: string,
): Promise<{ message: string; is_active: boolean }> {
  await ensureCsrfCookie();
  const response = await apiClient.patch<{
    success: boolean;
    message: string;
    data: { slug: string; is_active: boolean };
  }>(ORGANIZATION_API_ENDPOINTS.studentToggleStatus(studentSlug));
  return {
    message: response.data.message,
    is_active: response.data.data.is_active,
  };
}

export function getOrganizationStudentError(error: unknown, fallback: string): {
  message: string;
  status?: number;
  fieldErrors: Record<string, string>;
} {
  if (!axios.isAxiosError(error)) {
    return {
      message: error instanceof Error ? error.message : fallback,
      fieldErrors: {},
    };
  }

  const response = error.response?.data as
    | { message?: string; errors?: Record<string, string | string[]> }
    | undefined;
  const fieldErrors: Record<string, string> = {};
  for (const [field, value] of Object.entries(response?.errors ?? {})) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string") fieldErrors[field] = first;
  }

  const status = error.response?.status;
  return {
    status,
    fieldErrors,
    message: response?.message ?? (
      status === 401 ? "انتهت جلسة الدخول. سجّل الدخول مرة أخرى."
        : status === 403 ? "لا تملك صلاحية إدارة طلاب هذه الجهة."
          : status === 404 ? "الطالب أو المعلم أو البرنامج غير موجود."
            : fallback
    ),
  };
}
