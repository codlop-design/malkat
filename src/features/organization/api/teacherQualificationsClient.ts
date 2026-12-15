import axios from "axios";

import { ORGANIZATION_API_ENDPOINTS } from "@/src/constants/api";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";
import type {
  OrganizationTeacherQualificationResponse,
  OrganizationTeacherQualificationsResponse,
  ReviewTeacherQualificationResponse,
  ReviewTeacherQualificationStepResponse,
  TeacherQualificationsParams,
} from "../types/teacherQualifications";

export async function getOrganizationTeacherQualification(
  teacherSlug: string,
  signal?: AbortSignal,
): Promise<OrganizationTeacherQualificationResponse> {
  const response = await apiClient.get<OrganizationTeacherQualificationResponse>(
    ORGANIZATION_API_ENDPOINTS.teacherQualificationsBySlug(teacherSlug),
    { signal },
  );
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "تعذر تحميل تفاصيل تأهيل المعلم.");
  }
  return response.data;
}

export async function getOrganizationTeacherQualificationFile(
  teacherSlug: string,
  stepSlug: string,
): Promise<Blob> {
  const response = await apiClient.get(
    ORGANIZATION_API_ENDPOINTS.teacherQualificationStepFile(teacherSlug, stepSlug),
    { responseType: "blob" },
  );
  return response.data as Blob;
}

export async function reviewOrganizationTeacherQualification(
  teacherSlug: string,
  status: "accepted" | "rejected",
  rejectionReason: string | null = null,
): Promise<ReviewTeacherQualificationResponse> {
  await ensureCsrfCookie();
  const response = await apiClient.post<ReviewTeacherQualificationResponse>(
    ORGANIZATION_API_ENDPOINTS.teacherQualificationReview(teacherSlug),
    { status, rejection_reason: rejectionReason },
  );
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "تعذر تحديث حالة تأهيل المعلم.");
  }
  return response.data;
}

export async function approveOrganizationTeacherQualification(
  teacherSlug: string,
): Promise<ReviewTeacherQualificationResponse> {
  return reviewOrganizationTeacherQualification(teacherSlug, "accepted");
}

export async function reviewOrganizationTeacherQualificationStep(
  teacherSlug: string,
  stepSlug: string,
  status: "accepted" | "rejected",
  rejectionReason: string | null = null,
): Promise<ReviewTeacherQualificationStepResponse> {
  await ensureCsrfCookie();
  const response = await apiClient.post<ReviewTeacherQualificationStepResponse>(
    ORGANIZATION_API_ENDPOINTS.teacherQualificationStepReview(teacherSlug, stepSlug),
    { status, rejection_reason: rejectionReason },
  );
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "تعذر تحديث حالة خطوة التأهيل.");
  }
  return response.data;
}

export async function getOrganizationTeacherQualifications(
  params: TeacherQualificationsParams,
  signal?: AbortSignal,
): Promise<OrganizationTeacherQualificationsResponse> {
  const response = await apiClient.get<OrganizationTeacherQualificationsResponse>(
    ORGANIZATION_API_ENDPOINTS.teacherQualifications,
    {
      params: {
        ...params,
        search: params.search?.trim() || undefined,
      },
      signal,
    },
  );

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error(response.data.message || "استجابة متابعة التأهيل غير صالحة.");
  }

  return response.data;
}

export function getTeacherQualificationsError(error: unknown): {
  kind: "unauthorized" | "forbidden" | "error";
  message: string;
} {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return {
        kind: "unauthorized",
        message: "انتهت جلسة الدخول. سجّل الدخول مرة أخرى لمتابعة التأهيل.",
      };
    }
    if (error.response?.status === 403) {
      return {
        kind: "forbidden",
        message: "لا تملك صلاحية الوصول إلى بيانات تأهيل معلمي هذه الجهة.",
      };
    }
  }

  return {
    kind: "error",
    message:
      error instanceof Error
        ? error.message
        : "تعذر تحميل بيانات تأهيل المعلمين. حاول مرة أخرى.",
  };
}
