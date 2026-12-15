import { PRODUCT_API_ENDPOINTS } from "@/src/constants/api/products";
import { apiClient } from "@/src/lib/apiClient";

export type CourseFinalExamStatus = {
  is_passed: boolean;
  needs_review: boolean;
  status?: string | null;
  status_label?: string | null;
  feedback?: string | null;
};

type CourseStagesSummaryResponse = {
  success?: boolean;
  message?: string;
  course?: { final_exam?: CourseFinalExamStatus | null };
};

export async function getCourseFinalExamSummaryClient(courseSlug: string, signal?: AbortSignal) {
  const { data, status } = await apiClient.get<CourseStagesSummaryResponse>(
    PRODUCT_API_ENDPOINTS.courseStages(courseSlug),
    { params: { per_page: 100 }, signal, validateStatus: () => true },
  );

  if (status === 401 || status === 419) throw new Error("unauthorized");
  if (status === 403) throw new Error("forbidden");
  if (status >= 400 || data?.success !== true || !data.course) {
    throw new Error(data?.message || "تعذر تحميل نتيجة التقويم النهائي");
  }

  return data.course.final_exam ?? null;
}
