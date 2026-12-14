import { REGISTER_INTEREST_API_ENDPOINTS } from "@/src/constants/api";
import "server-only";

import { apiServer } from "@/src/lib/apiServer";
import type { LookupOption } from "@/src/features/register-interest/types";

type InterestCourseApiItem = { id: number; title: string; slug: string };
type CoursesResponse = { success?: boolean; data?: InterestCourseApiItem[] };

export async function getInterestCourses(): Promise<LookupOption[]> {
  try {
    const { data, status } = await apiServer.get<CoursesResponse>(REGISTER_INTEREST_API_ENDPOINTS.courses, {
      validateStatus: () => true,
    });
    if (status >= 400 || data?.success !== true || !Array.isArray(data.data)) return [];
    return data.data.map(({ id, title, slug }) => ({ id, title, slug }));
  } catch {
    return [];
  }
}
