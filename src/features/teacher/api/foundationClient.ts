import { PRODUCT_API_ENDPOINTS, TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type {
  CourseQuizAnswerPayload,
  QuizAnswerMediaType,
  StageExamCategory,
} from "@/src/features/products/api/getCourseQuizClient";
import type {
  CourseQuizLoadResult,
  CourseQuizSubmitResult,
} from "@/src/features/products/data/courseStages";
import {
  mapCourseQuizSubmitResponse,
  parseCourseQuizApiResponse,
} from "@/src/features/products/mapCourseStages";
import type {
  CourseQuizApiResponse,
  CourseQuizSubmitApiResponse,
} from "@/src/features/products/types/courseStagesApi";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";

export type FoundationQuizTarget =
  | "lesson"
  | "content"
  | "stageExam"
  | "finalExam";

const QUIZ_CHUNK_SIZE = 5 * 1024 * 1024;

function inferMediaType(file: File): QuizAnswerMediaType {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("audio/")) return "audio";
  if (file.type.startsWith("video/")) return "video";
  return "file";
}

async function uploadFoundationAnswerInChunks(
  file: File,
  mediaType: QuizAnswerMediaType,
): Promise<string | null> {
  const totalChunks = Math.max(1, Math.ceil(file.size / QUIZ_CHUNK_SIZE));
  const initRes = await apiClient.post<{
    success?: boolean;
    data?: { upload_id?: string; missing_chunks?: number[] };
  }>(
    PRODUCT_API_ENDPOINTS.quizAnswerChunksInit,
    {
      media_type: mediaType,
      filename: file.name,
      total_size: file.size,
      total_chunks: totalChunks,
      chunk_size: QUIZ_CHUNK_SIZE,
    },
    { validateStatus: () => true },
  );

  const uploadId = initRes.data?.data?.upload_id;
  if (initRes.status >= 400 || initRes.data?.success === false || !uploadId) {
    return null;
  }

  const missingChunks = Array.isArray(initRes.data?.data?.missing_chunks)
    ? initRes.data.data.missing_chunks
    : Array.from({ length: totalChunks }, (_, idx) => idx);

  for (const i of missingChunks) {
    const start = i * QUIZ_CHUNK_SIZE;
    const end = Math.min((i + 1) * QUIZ_CHUNK_SIZE, file.size);
    const form = new FormData();
    form.append("chunk", file.slice(start, end));

    const chunkRes = await apiClient.post<{ success?: boolean }>(
      PRODUCT_API_ENDPOINTS.quizAnswerChunkUpload(uploadId, i),
      form,
      { validateStatus: () => true },
    );

    if (chunkRes.status >= 400 || chunkRes.data?.success === false) {
      return null;
    }
  }

  return uploadId;
}

export async function getFoundationLessonDescriptionClient(
  slug: string,
  lessonId: number,
): Promise<{ description: string | null; fileUrl?: string | null } | null> {
  try {
    const { data, status } = await apiClient.get<{
      success?: boolean;
      data?: { description?: string | null; file_url?: string | null };
    }>(TEACHER_API_ENDPOINTS.foundationLessonDescription(slug, lessonId), {
      validateStatus: () => true,
    });

    if (status >= 400 || data?.success === false || !data?.data) {
      return null;
    }

    return {
      description: data.data.description ?? null,
      fileUrl: data.data.file_url ?? null,
    };
  } catch {
    return null;
  }
}

export async function completeFoundationLessonClient(
  slug: string,
  lessonId: number,
): Promise<{ success: boolean; message: string }> {
  try {
    await ensureCsrfCookie();
    const { data, status } = await apiClient.post<{
      success?: boolean;
      message?: string;
    }>(TEACHER_API_ENDPOINTS.foundationLessonComplete(slug, lessonId), undefined, {
      validateStatus: () => true,
    });

    if (status >= 400 || data?.success === false) {
      return {
        success: false,
        message: data?.message || "تعذر تحديد الدرس كمكتمل.",
      };
    }

    return {
      success: true,
      message: data?.message || "تم تحديد الدرس كمكتمل بنجاح.",
    };
  } catch {
    return { success: false, message: "تعذر تحديد الدرس كمكتمل." };
  }
}

export async function getFoundationQuizClient(
  slug: string,
  id: number,
  target: FoundationQuizTarget,
  category?: StageExamCategory,
  quizId?: number,
): Promise<CourseQuizLoadResult | null> {
  let endpoint: string;
  if (target === "content") {
    if (!quizId) return null;
    endpoint = TEACHER_API_ENDPOINTS.foundationContentQuiz(slug, id, quizId);
  } else if (target === "stageExam") {
    if (!quizId) return null;
    endpoint = TEACHER_API_ENDPOINTS.foundationStageExam(slug, id, quizId);
  } else if (target === "finalExam") {
    endpoint = TEACHER_API_ENDPOINTS.foundationFinalExam(slug);
  } else {
    endpoint = TEACHER_API_ENDPOINTS.foundationLessonQuiz(slug, id);
  }

  const { data, status } = await apiClient.get<CourseQuizApiResponse>(endpoint, {
    validateStatus: () => true,
    params: target === "stageExam" && category ? { category } : undefined,
  });

  if (status >= 400 || (data?.success === false && !data?.data)) {
    return null;
  }

  return parseCourseQuizApiResponse(data ?? {});
}

export async function submitFoundationQuizClient(
  slug: string,
  id: number,
  answers: CourseQuizAnswerPayload[],
  target: FoundationQuizTarget,
  quizId?: number,
): Promise<CourseQuizSubmitResult | null> {
  await ensureCsrfCookie();

  let endpoint: string;
  if (target === "content") {
    if (!quizId) return null;
    endpoint = TEACHER_API_ENDPOINTS.foundationContentQuizSubmit(slug, id, quizId);
  } else if (target === "stageExam") {
    if (!quizId) return null;
    endpoint = TEACHER_API_ENDPOINTS.foundationStageExamSubmit(slug, id, quizId);
  } else if (target === "finalExam") {
    endpoint = TEACHER_API_ENDPOINTS.foundationFinalExamSubmit(slug);
  } else {
    endpoint = TEACHER_API_ENDPOINTS.foundationLessonQuizSubmit(slug, id);
  }

  const hasUploads = answers.some((answer) => answer.file instanceof File);
  let requestBody:
    | FormData
    | { answers: Omit<CourseQuizAnswerPayload, "file" | "media_type">[] };

  if (hasUploads) {
    const formData = new FormData();
    for (let index = 0; index < answers.length; index += 1) {
      const answer = answers[index];
      formData.append(
        `answers[${index}][question_id]`,
        String(answer.question_id),
      );
      if (answer.answer_id != null) {
        formData.append(`answers[${index}][answer_id]`, String(answer.answer_id));
      }
      if (answer.text_answer != null) {
        formData.append(`answers[${index}][text_answer]`, answer.text_answer);
      }
      if (answer.file) {
        const mediaType = answer.media_type ?? inferMediaType(answer.file);
        const uploadId = await uploadFoundationAnswerInChunks(
          answer.file,
          mediaType,
        );
        if (uploadId) {
          formData.append(`answers[${index}][uploaded_file_id]`, uploadId);
        } else {
          formData.append(`answers[${index}][file]`, answer.file);
        }
      }
    }
    requestBody = formData;
  } else {
    requestBody = {
      answers: answers.map((answer) => ({
        question_id: answer.question_id,
        ...(answer.answer_id != null ? { answer_id: answer.answer_id } : {}),
        ...(answer.text_answer != null
          ? { text_answer: answer.text_answer }
          : {}),
      })),
    };
  }

  const { data, status } = await apiClient.post<CourseQuizSubmitApiResponse>(
    endpoint,
    requestBody,
    { validateStatus: () => true },
  );

  if (status >= 400 || data?.success === false) {
    return null;
  }

  return mapCourseQuizSubmitResponse(data ?? {});
}
