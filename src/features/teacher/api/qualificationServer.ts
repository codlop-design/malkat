import "server-only";

import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type { TeacherQualificationData } from "@/src/features/teacher/types";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";

type QualificationApiResponse = {
  success?: boolean;
  message?: string;
  data?: TeacherQualificationData;
};

export async function getTeacherQualification(): Promise<TeacherQualificationData | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl) {
    return null;
  }

  try {
    const fetchOptions = await getServerApiFetchOptions(0);
    const response = await fetch(
      `${baseUrl}${TEACHER_API_ENDPOINTS.qualification}`,
      {
      ...fetchOptions,
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as QualificationApiResponse;
    if (!json.success || !json.data) {
      return null;
    }

    return json.data;
  } catch {
    return null;
  }
}
