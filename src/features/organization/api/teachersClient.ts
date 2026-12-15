import axios from "axios";

import { ORGANIZATION_API_ENDPOINTS } from "@/src/constants/api";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";
import type {
  OrganizationCourseListResponse,
  OrganizationTeacher,
  OrganizationTeacherMutationResponse,
  OrganizationTeacherPayload,
  OrganizationTeacherUpdatePayload,
  OrganizationTeachersListResponse,
} from "../types/teachers";

export type OrganizationTeacherListParams = {
  page: number;
  per_page: number;
  search?: string;
  is_active?: boolean;
  course_slug?: string;
  status?: string;
};

export async function getOrganizationTeachers(
  params: OrganizationTeacherListParams,
  signal?: AbortSignal,
): Promise<OrganizationTeachersListResponse> {
  const response = await apiClient.get<OrganizationTeachersListResponse>(
    ORGANIZATION_API_ENDPOINTS.teachers,
    {
      params: {
        ...params,
        search: params.search?.trim() || undefined,
        course_slug: params.course_slug || undefined,
        status: params.status || undefined,
      },
      signal,
    },
  );
  return response.data;
}

export async function getOrganizationCourses(
  signal?: AbortSignal,
): Promise<OrganizationCourseListResponse> {
  const response = await apiClient.get<OrganizationCourseListResponse>(
    ORGANIZATION_API_ENDPOINTS.courses,
    { signal },
  );
  return response.data;
}

export async function getOrganizationTeacher(
  teacherSlug: string,
): Promise<OrganizationTeacher> {
  const response = await apiClient.get<{
    success: boolean;
    message: string;
    data: OrganizationTeacher;
  }>(ORGANIZATION_API_ENDPOINTS.teacherBySlug(teacherSlug));
  return response.data.data;
}

export async function createOrganizationTeacher(
  payload: OrganizationTeacherPayload,
): Promise<OrganizationTeacherMutationResponse> {
  await ensureCsrfCookie();
  const response = await apiClient.post<OrganizationTeacherMutationResponse>(
    ORGANIZATION_API_ENDPOINTS.teachers,
    payload,
  );
  return response.data;
}

export async function updateOrganizationTeacher(
  teacherSlug: string,
  payload: OrganizationTeacherUpdatePayload,
): Promise<OrganizationTeacherMutationResponse> {
  await ensureCsrfCookie();
  const response = await apiClient.post<OrganizationTeacherMutationResponse>(
    ORGANIZATION_API_ENDPOINTS.teacherBySlug(teacherSlug),
    payload,
  );
  return response.data;
}

export async function toggleOrganizationTeacherStatus(
  teacherSlug: string,
): Promise<{ message: string; is_active: boolean }> {
  await ensureCsrfCookie();
  const response = await apiClient.patch<{
    success: boolean;
    message: string;
    data: { slug: string; is_active: boolean };
  }>(ORGANIZATION_API_ENDPOINTS.teacherToggleStatus(teacherSlug));
  return { message: response.data.message, is_active: response.data.data.is_active };
}

export function getOrganizationTeacherError(
  error: unknown,
  fallback: string,
): { message: string; status?: number; fieldErrors: Record<string, string> } {
  if (!axios.isAxiosError(error)) {
    return {
      message: error instanceof Error ? error.message : fallback,
      fieldErrors: {},
    };
  }

  const data = error.response?.data as
    | { message?: string; errors?: Record<string, string | string[]> }
    | undefined;
  const fieldErrors: Record<string, string> = {};
  for (const [field, value] of Object.entries(data?.errors ?? {})) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string") fieldErrors[field] = first;
  }

  return {
    status: error.response?.status,
    fieldErrors,
    message:
      data?.message ??
      (error.response?.status === 403
        ? "لا تملك صلاحية إدارة معلمي هذه الجهة."
        : error.response?.status === 404
          ? "المعلم أو البرنامج المطلوب غير موجود."
          : error.response?.status === 401
            ? "انتهت جلسة الدخول. سجّل الدخول مرة أخرى."
            : fallback),
  };
}
