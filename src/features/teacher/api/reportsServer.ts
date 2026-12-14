import "server-only";

import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type { TeacherReportData } from "@/src/features/teacher/types";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";

type ReportsApiResponse = {
  success?: boolean;
  message?: string;
  data?: TeacherReportData;
};

export async function getTeacherReports(params?: {
  course_slug?: string;
  from_date?: string;
  to_date?: string;
}): Promise<TeacherReportData | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl) {
    return null;
  }

  const query = new URLSearchParams();
  if (params?.course_slug?.trim()) {
    query.set("course_slug", params.course_slug.trim());
  }
  if (params?.from_date?.trim()) {
    query.set("from_date", params.from_date.trim());
  }
  if (params?.to_date?.trim()) {
    query.set("to_date", params.to_date.trim());
  }

  const qs = query.toString();
  const url = `${baseUrl}${TEACHER_API_ENDPOINTS.reports}${qs ? `?${qs}` : ""}`;

  try {
    const fetchOptions = await getServerApiFetchOptions(0);
    const response = await fetch(url, {
      ...fetchOptions,
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as ReportsApiResponse;
    if (!json.success || !json.data) {
      return null;
    }

    return json.data;
  } catch {
    return null;
  }
}
