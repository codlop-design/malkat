import axios from "axios";

import { ORGANIZATION_API_ENDPOINTS } from "@/src/constants/api";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";
import type {
  OrganizationCorrectionGrade,
  OrganizationStudentCorrection,
  OrganizationStudentCorrectionsResponse,
  OrganizationStudentProgressResponse,
  OrganizationStudentStagesData,
  OrganizationTeacherStudentsProgressResponse,
} from "../types/progress";

export type OrganizationCorrectionsParams = {
  page?: number;
  per_page?: number;
  search?: string;
  teacher_slug?: string;
  student_slug?: string;
  course_slug?: string;
  status?: "pending" | "passed" | "failed";
};

export async function getOrganizationCorrections(
  params: OrganizationCorrectionsParams = {},
  signal?: AbortSignal,
): Promise<OrganizationStudentCorrectionsResponse> {
  const response = await apiClient.get<OrganizationStudentCorrectionsResponse>(
    ORGANIZATION_API_ENDPOINTS.corrections,
    {
      params: {
        ...params,
        page: params.page ?? 1,
        per_page: params.per_page ?? 15,
        search: params.search?.trim() || undefined,
        teacher_slug: params.teacher_slug || undefined,
        student_slug: params.student_slug || undefined,
        course_slug: params.course_slug || undefined,
        status: params.status || undefined,
      },
      signal,
    },
  );
  return response.data;
}

export async function getOrganizationCorrection(
  correctionSlug: string,
  signal?: AbortSignal,
): Promise<OrganizationStudentCorrection> {
  const response = await apiClient.get<{
    success: boolean;
    message: string;
    data: OrganizationStudentCorrection;
  }>(ORGANIZATION_API_ENDPOINTS.correctionBySlug(correctionSlug), { signal });
  return response.data.data;
}

export async function submitOrganizationCorrection(
  correctionSlug: string,
  questions: OrganizationCorrectionGrade[],
): Promise<{ message: string; data: OrganizationStudentCorrection }> {
  await ensureCsrfCookie();
  const response = await apiClient.post<{
    success: boolean;
    message: string;
    data: OrganizationStudentCorrection;
  }>(ORGANIZATION_API_ENDPOINTS.correctionBySlug(correctionSlug), { questions });
  return { message: response.data.message, data: response.data.data };
}

export type TeacherStudentsProgressParams = {
  page: number;
  per_page: number;
  search?: string;
  course_slug?: string;
  is_active?: boolean;
};

export async function getTeacherStudentsProgress(
  teacherSlug: string,
  params: TeacherStudentsProgressParams,
  signal?: AbortSignal,
): Promise<OrganizationTeacherStudentsProgressResponse> {
  const response = await apiClient.get<OrganizationTeacherStudentsProgressResponse>(
    ORGANIZATION_API_ENDPOINTS.teacherStudentsProgress(teacherSlug),
    {
      params: {
        ...params,
        search: params.search?.trim() || undefined,
        course_slug: params.course_slug || undefined,
      },
      signal,
    },
  );
  return response.data;
}

export async function getOrganizationStudentProgress(
  studentSlug: string,
  signal?: AbortSignal,
): Promise<OrganizationStudentProgressResponse> {
  const response = await apiClient.get<OrganizationStudentProgressResponse>(
    ORGANIZATION_API_ENDPOINTS.studentBySlug(studentSlug),
    { signal },
  );
  return response.data;
}

export async function getOrganizationStudentStages(
  studentSlug: string,
  signal?: AbortSignal,
): Promise<OrganizationStudentStagesData> {
  const response = await apiClient.get<{
    success: boolean;
    message: string;
    data: OrganizationStudentStagesData;
  }>(ORGANIZATION_API_ENDPOINTS.studentStages(studentSlug), { signal });
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "تعذر تحميل مراحل الطالب.");
  }
  return response.data.data;
}

export async function getOrganizationStudentCorrections(
  studentSlug: string,
  page = 1,
  perPage = 100,
  signal?: AbortSignal,
): Promise<OrganizationStudentCorrectionsResponse> {
  return getOrganizationCorrections(
    { student_slug: studentSlug, page, per_page: perPage },
    signal,
  );
}

export function getOrganizationCorrectionError(error: unknown, fallback: string): { message: string; status?: number } {
  if (!axios.isAxiosError(error)) {
    return { message: error instanceof Error ? error.message : fallback };
  }

  const status = error.response?.status;
  const data = error.response?.data as { message?: string; errors?: Record<string, string | string[]> } | undefined;
  const firstValidationMessage = Object.values(data?.errors ?? {}).flatMap((value) => Array.isArray(value) ? value : [value]).find((value) => typeof value === "string");
  const statusMessage = status === 401 ? "انتهت جلسة الدخول. سجّل الدخول مرة أخرى."
    : status === 403 ? "لا تملك صلاحية عرض أو تصحيح هذا التسليم."
      : status === 404 ? "التسليم غير موجود أو لم يعد متاحًا للجهة."
        : status === 409 ? "تم تعديل حالة هذا التسليم من مستخدم آخر. أعدنا تحميل البيانات الحالية."
          : undefined;

  return {
    status,
    message: data?.message || firstValidationMessage || statusMessage || fallback,
  };
}
