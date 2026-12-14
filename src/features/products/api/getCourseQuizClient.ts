import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";
import {
  mapCourseQuizSubmitResponse,
  parseCourseQuizApiResponse,
} from "@/src/features/products/mapCourseStages";
import type {
  CourseQuizLoadResult,
  CourseQuizSubmitResult,
} from "@/src/features/products/data/courseStages";
import type {
  CourseQuizApiResponse,
  CourseQuizSubmitApiResponse,
} from "@/src/features/products/types/courseStagesApi";

export async function getCourseQuizClient(
  slug: string,
  lessonId: number,
  target: "lesson" | "content" = "lesson",
): Promise<CourseQuizLoadResult | null> {
  const endpoint = target === "content"
    ? `/v2/courses/${slug}/contents/${lessonId}/quiz`
    : `/v2/courses/${slug}/lessons/${lessonId}/quiz`;
  const { data, status } = await apiClient.get<CourseQuizApiResponse>(
    endpoint,
    { validateStatus: () => true },
  );

  console.log("[CourseQuiz] load response", {
    slug,
    lessonId,
    status,
    raw: data,
  });

  if (status >= 400 || (data?.success === false && !data?.data)) {
    console.warn("[CourseQuiz] load failed", { slug, lessonId, status, raw: data });
    return null;
  }

  const mapped = parseCourseQuizApiResponse(data ?? {});

  console.log("[CourseQuiz] load mapped", mapped);

  return mapped;
}

export type CourseQuizAnswerPayload = {
  question_id: number;
  answer_id: number;
};

export async function submitCourseQuizClient(
  slug: string,
  lessonId: number,
  answers: CourseQuizAnswerPayload[],
  target: "lesson" | "content" = "lesson",
): Promise<CourseQuizSubmitResult | null> {
  await ensureCsrfCookie();

  const requestBody = { answers };

  const endpoint = target === "content"
    ? `/v2/courses/${slug}/contents/${lessonId}/quiz/submit`
    : `/v2/courses/${slug}/lessons/${lessonId}/quiz/submit`;

  console.log("[CourseQuiz] submit request", {
    slug,
    lessonId,
    target,
    url: endpoint,
    body: requestBody,
  });

  const { data, status } = await apiClient.post<CourseQuizSubmitApiResponse>(
    endpoint,
    requestBody,
    { validateStatus: () => true },
  );

  console.log("[CourseQuiz] submit response", {
    status,
    raw: data,
  });

  if (status >= 400 || data?.success === false) {
    console.warn("[CourseQuiz] submit failed", { status, raw: data });
    return null;
  }

  const mapped = mapCourseQuizSubmitResponse(data ?? {});

  console.log("[CourseQuiz] submit mapped", mapped);

  return mapped;
}
