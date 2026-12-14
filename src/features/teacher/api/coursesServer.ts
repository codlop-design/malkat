import "server-only";

import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type { TeacherCourseSummary } from "@/src/features/teacher/types";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";

type TeacherCoursesApiResponse = {
  success?: boolean;
  message?: string;
  data?: TeacherCourseSummary[];
};

export async function getTeacherCourses(): Promise<
  TeacherCourseSummary[] | null
> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl) {
    return null;
  }

  try {
    const fetchOptions = await getServerApiFetchOptions(0);
    const response = await fetch(
      `${baseUrl}${TEACHER_API_ENDPOINTS.courses}`,
      {
      ...fetchOptions,
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as TeacherCoursesApiResponse;
    if (!json.success || !Array.isArray(json.data)) {
      return null;
    }

    return json.data;
  } catch {
    return null;
  }
}
