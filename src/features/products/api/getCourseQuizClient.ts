import { PRODUCT_API_ENDPOINTS } from "@/src/constants/api";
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

export type StageExamCategory = "assessment" | "performance_task";

export async function getCourseQuizClient(
  slug: string,
  lessonId: number,
  target: "lesson" | "content" | "stageExam" | "finalExam" = "lesson",
  category?: StageExamCategory,
  contentQuizId?: number,
): Promise<CourseQuizLoadResult | null> {
  const endpoint = target === "content"
    ? PRODUCT_API_ENDPOINTS.courseContentQuiz(slug, lessonId, contentQuizId)
      : target === "stageExam"
      ? `${PRODUCT_API_ENDPOINTS.stageExam(slug, lessonId)}${category ? `?category=${category}` : ""}`
      : target === "finalExam"
        ? PRODUCT_API_ENDPOINTS.courseFinalExam(slug)
      : PRODUCT_API_ENDPOINTS.courseLessonQuiz(slug, lessonId);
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
  answer_id?: number;
  text_answer?: string;
  file?: File;
};

export async function submitCourseQuizClient(
  slug: string,
  lessonId: number,
  answers: CourseQuizAnswerPayload[],
  target: "lesson" | "content" | "stageExam" | "finalExam" = "lesson",
  category?: StageExamCategory,
  contentQuizId?: number,
): Promise<CourseQuizSubmitResult | null> {
  await ensureCsrfCookie();

  const hasUploads = answers.some((answer) => answer.file instanceof File);
  let requestBody: FormData | { answers: Omit<CourseQuizAnswerPayload, "file">[] };
  if (hasUploads) {
    const formData = new FormData();
    answers.forEach((answer, index) => {
      formData.append(`answers[${index}][question_id]`, String(answer.question_id));
      if (answer.answer_id != null) formData.append(`answers[${index}][answer_id]`, String(answer.answer_id));
      if (answer.text_answer != null) formData.append(`answers[${index}][text_answer]`, answer.text_answer);
      if (answer.file) formData.append(`answers[${index}][file]`, answer.file);
    });
    requestBody = formData;
  } else {
    requestBody = {
      answers: answers.map((answer) => ({
        question_id: answer.question_id,
        ...(answer.answer_id != null ? { answer_id: answer.answer_id } : {}),
        ...(answer.text_answer != null ? { text_answer: answer.text_answer } : {}),
      })),
    };
  }

  const endpoint = target === "content"
    ? PRODUCT_API_ENDPOINTS.courseContentQuizSubmit(slug, lessonId, contentQuizId)
    : target === "stageExam"
      ? PRODUCT_API_ENDPOINTS.submitStageExam(slug, lessonId)
      : target === "finalExam"
        ? PRODUCT_API_ENDPOINTS.submitCourseFinalExam(slug)
      : PRODUCT_API_ENDPOINTS.courseLessonQuizSubmit(slug, lessonId);

  console.log("[CourseQuiz] submit request", {
    slug,
    lessonId,
    target,
    category,
    url: endpoint,
    body: requestBody,
  });

  const { data, status } = await apiClient.post<CourseQuizSubmitApiResponse>(
    endpoint,
    requestBody,
    { validateStatus: () => true },
  );

  console.log("[CourseQuiz] backend submit response", {
    httpStatus: status,
    body: data,
  });

  if (status >= 400 || data?.success === false) {
    console.warn("[CourseQuiz] submit failed", { status, raw: data });
    return null;
  }

  const mapped = mapCourseQuizSubmitResponse(data ?? {});

  console.log("[CourseQuiz] submit mapped", mapped);

  return mapped;
}
