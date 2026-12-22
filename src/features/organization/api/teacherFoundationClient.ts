import axios from "axios";

import { ORGANIZATION_API_ENDPOINTS } from "@/src/constants/api";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";
import type {
  OrganizationTeacherFoundationCorrectionDetail,
  OrganizationTeacherFoundationCorrectionsResponse,
  OrganizationTeacherFoundationGrade,
  OrganizationTeacherFoundationProgress,
  OrganizationTeacherFoundationStagesData,
} from "../types/teacherFoundation";

export type OrganizationTeacherFoundationCorrectionsParams = {
  page?: number;
  per_page?: number;
  search?: string;
  teacher_slug?: string;
  course_slug?: string;
  status?: "pending" | "passed" | "failed";
};

export async function getOrganizationTeacherFoundationProgress(
  teacherSlug: string,
  signal?: AbortSignal,
): Promise<OrganizationTeacherFoundationProgress> {
  const response = await apiClient.get<{
    success: boolean;
    message?: string;
    data: OrganizationTeacherFoundationProgress;
  }>(ORGANIZATION_API_ENDPOINTS.teacherFoundationByTeacher(teacherSlug), {
    signal,
  });
  return response.data.data;
}

export async function getOrganizationTeacherFoundationStages(
  teacherSlug: string,
  signal?: AbortSignal,
): Promise<OrganizationTeacherFoundationStagesData> {
  const response = await apiClient.get<{
    success: boolean;
    message?: string;
    data: OrganizationTeacherFoundationStagesData;
  }>(ORGANIZATION_API_ENDPOINTS.teacherFoundationStages(teacherSlug), {
    signal,
  });
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "تعذر تحميل مراحل المعلم.");
  }
  return response.data.data;
}

export async function getOrganizationTeacherFoundationCorrections(
  params: OrganizationTeacherFoundationCorrectionsParams = {},
  signal?: AbortSignal,
): Promise<OrganizationTeacherFoundationCorrectionsResponse> {
  const response =
    await apiClient.get<OrganizationTeacherFoundationCorrectionsResponse>(
      ORGANIZATION_API_ENDPOINTS.teacherFoundationCorrections,
      {
        params: {
          page: params.page ?? 1,
          per_page: params.per_page ?? 15,
          search: params.search?.trim() || undefined,
          teacher_slug: params.teacher_slug || undefined,
          course_slug: params.course_slug || undefined,
          status: params.status || undefined,
        },
        signal,
      },
    );
  return response.data;
}

export async function getOrganizationTeacherFoundationCorrection(
  correctionSlug: string,
  signal?: AbortSignal,
): Promise<OrganizationTeacherFoundationCorrectionDetail> {
  const response = await apiClient.get<{
    success: boolean;
    message?: string;
    data: OrganizationTeacherFoundationCorrectionDetail;
  }>(
    ORGANIZATION_API_ENDPOINTS.teacherFoundationCorrectionBySlug(
      correctionSlug,
    ),
    { signal },
  );
  return response.data.data;
}

export async function submitOrganizationTeacherFoundationCorrection(
  correctionSlug: string,
  questions: OrganizationTeacherFoundationGrade[],
): Promise<{
  message: string;
  data: OrganizationTeacherFoundationCorrectionDetail;
}> {
  await ensureCsrfCookie();
  const response = await apiClient.post<{
    success: boolean;
    message: string;
    data: OrganizationTeacherFoundationCorrectionDetail;
  }>(
    ORGANIZATION_API_ENDPOINTS.teacherFoundationCorrectionBySlug(
      correctionSlug,
    ),
    { questions },
  );
  return { message: response.data.message, data: response.data.data };
}

export function getOrganizationTeacherFoundationError(
  error: unknown,
  fallback: string,
): { message: string; status?: number } {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) return { message: data.message, status };
    if (status === 401)
      return { message: "انتهت جلسة الدخول. سجّل الدخول مرة أخرى.", status };
    if (status === 403)
      return { message: "لا تملك صلاحية تنفيذ هذا الإجراء.", status };
    if (status === 404)
      return { message: "لم يتم العثور على البيانات المطلوبة.", status };
    if (status === 422)
      return { message: "تحقق من صحة البيانات المدخلة.", status };
  }
  return { message: fallback };
}
