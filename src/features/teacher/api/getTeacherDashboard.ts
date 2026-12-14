import "server-only";

import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type { TeacherDashboardSummary } from "@/src/features/teacher/types";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";

type TeacherDashboardApiResponse = {
  success?: boolean;
  message?: string;
  data?: TeacherDashboardSummary;
};

export async function getTeacherDashboard(): Promise<TeacherDashboardSummary | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl) {
    return null;
  }

  try {
    const fetchOptions = await getServerApiFetchOptions(0);
    const response = await fetch(
      `${baseUrl}${TEACHER_API_ENDPOINTS.dashboard}`,
      {
      ...fetchOptions,
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as TeacherDashboardApiResponse;
    if (!json.success || !json.data) {
      return null;
    }

    return json.data;
  } catch {
    return null;
  }
}
