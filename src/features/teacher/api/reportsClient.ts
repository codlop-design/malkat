import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type { TeacherReportData } from "@/src/features/teacher/types";
import { apiClient } from "@/src/lib/apiClient";

type ReportsApiResponse = {
  success?: boolean;
  message?: string;
  data?: TeacherReportData;
};

export async function fetchTeacherReports(params?: {
  course_slug?: string;
  from_date?: string;
  to_date?: string;
}): Promise<TeacherReportData | null> {
  try {
    const { data, status } = await apiClient.get<ReportsApiResponse>(
      TEACHER_API_ENDPOINTS.reports,
      {
        params: {
          course_slug: params?.course_slug?.trim() || undefined,
          from_date: params?.from_date?.trim() || undefined,
          to_date: params?.to_date?.trim() || undefined,
        },
      },
    );

    if (status >= 400 || !data.success || !data.data) {
      return null;
    }

    return data.data;
  } catch {
    return null;
  }
}
