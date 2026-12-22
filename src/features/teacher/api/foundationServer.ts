import "server-only";

import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type { StudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import { mapCourseStagesResponse } from "@/src/features/products/mapCourseStages";
import type { CourseStagesApiResponse } from "@/src/features/products/types/courseStagesApi";
import type { TeacherFoundationData } from "@/src/features/teacher/types";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";

type FoundationApiResponse = {
  success?: boolean;
  message?: string;
  data?: TeacherFoundationData;
};

export async function getTeacherFoundation(): Promise<{
  status: "ok" | "locked" | "error";
  data: TeacherFoundationData | null;
  message?: string;
}> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl) return { status: "error", data: null };

  try {
    const fetchOptions = await getServerApiFetchOptions(0);
    const response = await fetch(`${baseUrl}${TEACHER_API_ENDPOINTS.foundation}`, {
      ...fetchOptions,
      cache: "no-store",
    });

    if (response.status === 403) {
      const json = (await response.json().catch(() => null)) as FoundationApiResponse | null;
      return {
        status: "locked",
        data: null,
        message: json?.message,
      };
    }

    if (!response.ok) {
      return { status: "error", data: null };
    }

    const json = (await response.json()) as FoundationApiResponse;
    if (!json.success || !json.data) {
      return { status: "error", data: null, message: json.message };
    }

    return { status: "ok", data: json.data };
  } catch {
    return { status: "error", data: null };
  }
}

export async function getTeacherFoundationCourseStages(
  slug: string,
): Promise<StudentCourseLearningData | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl) return null;

  try {
    const fetchOptions = await getServerApiFetchOptions(0);
    const response = await fetch(
      `${baseUrl}${TEACHER_API_ENDPOINTS.foundationCourseStages(slug)}?per_page=100`,
      {
        ...fetchOptions,
        cache: "no-store",
      },
    );

    if (!response.ok) return null;

    const payload = (await response.json()) as CourseStagesApiResponse;
    if (payload.success !== true || !payload.course) {
      return null;
    }

    return {
      course: payload.course,
      stages: mapCourseStagesResponse(payload),
    };
  } catch {
    return null;
  }
}
