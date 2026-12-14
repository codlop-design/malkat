import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";
import type { CourseLessonCompletionApiResponse } from "@/src/features/products/types/courseStagesApi";

export async function completeStudentCourseLessonClient(
  slug: string,
  lessonId: number,
): Promise<boolean> {
  try {
    await ensureCsrfCookie();
    const { data, status } = await apiClient.post<CourseLessonCompletionApiResponse>(
      `/v2/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/complete`,
      {},
      { validateStatus: () => true },
    );

    return (
      status < 400 &&
      data?.success === true &&
      data.data?.lesson_id === lessonId &&
      data.data.is_completed === true
    );
  } catch {
    return false;
  }
}
