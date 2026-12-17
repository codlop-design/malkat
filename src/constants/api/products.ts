import type { CatalogSectionKey } from "@/src/features/products/types";
import { VERSION } from "./version";

export const CATALOG_API_ENDPOINTS: Record<CatalogSectionKey, string> = {
  books: `${VERSION}/books`,
  courses: `${VERSION}/courses`,
  services: `${VERSION}/services`,
  activities: `${VERSION}/activities`,
  guides: `${VERSION}/evidences`,
};

export const PRODUCT_API_ENDPOINTS = {
  bundleProducts: `${VERSION}/bundle-products`,
  bundleProductDetails: (slug: string) => `${VERSION}/bundle-products/${encodeURIComponent(slug)}/details`,
  bundleCourses: `${VERSION}/bundle-courses`,
  courseBundleCourses: (slug: string) => `${VERSION}/courses/${encodeURIComponent(slug)}`,
  courseStages: (slug: string) => `${VERSION}/courses/${encodeURIComponent(slug)}/stages`,
  courseLessonQuiz: (slug: string, lessonId: string | number) =>
    `${VERSION}/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/quiz`,
  courseLessonQuizSubmit: (slug: string, lessonId: string | number) =>
    `${VERSION}/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/quiz/submit`,
  courseContentQuiz: (slug: string, contentId: string | number, quizId?: string | number) =>
    `${VERSION}/courses/${encodeURIComponent(slug)}/contents/${contentId}${quizId == null ? "/quiz" : `/quizzes/${quizId}`}`,
  courseContentQuizSubmit: (slug: string, contentId: string | number, quizId?: string | number) =>
    `${VERSION}/courses/${encodeURIComponent(slug)}/contents/${contentId}${quizId == null ? "/quiz/submit" : `/quizzes/${quizId}/submit`}`,
  stageExamDetails: (slug: string, stageId: number, quizId: number) =>
    `${VERSION}/courses/${encodeURIComponent(slug)}/contents/${stageId}/stage-exams/${quizId}`,
  stageExam: (slug: string, stageId: string | number) =>
    `${VERSION}/courses/${encodeURIComponent(slug)}/contents/${stageId}/stage-exam`,
  submitStageExam: (slug: string, stageId: string | number) =>
    `${VERSION}/courses/${encodeURIComponent(slug)}/contents/${stageId}/stage-exam/submit`,
  courseFinalExam: (slug: string) => `${VERSION}/courses/${encodeURIComponent(slug)}/final-exam`,
  submitCourseFinalExam: (slug: string) => `${VERSION}/courses/${encodeURIComponent(slug)}/final-exam/submit`,
  quizAnswerChunksInit: `${VERSION}/courses/quiz-answer-uploads/chunks`,
  quizAnswerChunkUpload: (uploadId: string, chunkIndex: number) =>
    `${VERSION}/courses/quiz-answer-uploads/chunks/${encodeURIComponent(uploadId)}/${chunkIndex}`,
  courseLessonDescription: (slug: string, lessonId: string | number) =>
    `${VERSION}/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/description`,
  courseLessonComplete: (slug: string, lessonId: string | number) =>
    `${VERSION}/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/complete`,
  courseCertificate: (slug: string) => `${VERSION}/courses/${encodeURIComponent(slug)}/certificate`,
  courseInterestList: `${VERSION}/courses/list`,
  similarProducts: (category: CatalogSectionKey, slug: string) =>
    `${CATALOG_API_ENDPOINTS[category]}/${encodeURIComponent(slug)}/similar`,
  productDetails: (category: CatalogSectionKey, slug: string) =>
    `${CATALOG_API_ENDPOINTS[category]}/${encodeURIComponent(slug)}/details`,
  favouriteToggle: `${VERSION}/favourites/toggle`,
  favouriteList: {
    books: `${VERSION}/favourites/books`,
    courses: `${VERSION}/favourites/courses`,
    services: `${VERSION}/favourites/services`,
    activities: `${VERSION}/favourites/activities`,
    guides: `${VERSION}/favourites/evidences`,
  } satisfies Record<CatalogSectionKey, string>,
  rate: `${VERSION}/rate`,
} as const;
