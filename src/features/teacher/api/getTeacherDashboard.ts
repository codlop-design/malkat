import "server-only";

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
    const response = await fetch(`${baseUrl}/v2/teacher`, {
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
