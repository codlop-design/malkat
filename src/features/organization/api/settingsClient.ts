import axios from "axios";

import { ORGANIZATION_API_ENDPOINTS } from "@/src/constants/api";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";

export type OrganizationSettingsData = {
  late_submission_hours: number;
};

type OrganizationSettingsResponse = {
  success?: boolean;
  message?: string;
  data?: OrganizationSettingsData;
};

export async function getOrganizationSettings(
  signal?: AbortSignal,
): Promise<OrganizationSettingsData> {
  const response = await apiClient.get<OrganizationSettingsResponse>(
    ORGANIZATION_API_ENDPOINTS.settings,
    { signal },
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "تعذر تحميل إعدادات الجهة.");
  }

  return response.data.data;
}

export async function updateOrganizationSettings(
  lateSubmissionHours: number,
): Promise<{ message: string; data: OrganizationSettingsData }> {
  await ensureCsrfCookie();

  const response = await apiClient.post<OrganizationSettingsResponse>(
    ORGANIZATION_API_ENDPOINTS.settings,
    { late_submission_hours: lateSubmissionHours },
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "تعذر تحديث إعدادات الجهة.");
  }

  return {
    message: response.data.message || "تم تحديث إعدادات الجهة بنجاح.",
    data: response.data.data,
  };
}

export function getOrganizationSettingsError(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as { message?: string } | undefined;
    if (body?.message) return body.message;
  }
  return error instanceof Error ? error.message : fallback;
}
