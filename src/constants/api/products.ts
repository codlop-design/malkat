import type { CatalogSectionKey } from "@/src/features/products/types";

export const CATALOG_API_ENDPOINTS: Record<CatalogSectionKey, string> = {
  books: "/v2/books",
  courses: "/v2/courses",
  services: "/v2/services",
  activities: "/v2/activities",
  guides: "/v2/evidences",
};

export const PRODUCT_API_ENDPOINTS = {
  bundleProducts: "/v2/bundle-products",
  bundleProductDetails: (slug: string) => `/v2/bundle-products/${encodeURIComponent(slug)}/details`,
  bundleCourses: "/v2/bundle-courses",
  courseBundleCourses: (slug: string) => `/v2/courses/${encodeURIComponent(slug)}`,
  courseStages: (slug: string) => `/v2/courses/${encodeURIComponent(slug)}/stages`,
  courseLessonQuiz: (slug: string, lessonId: string | number) =>
    `/v2/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/quiz`,
  courseLessonQuizSubmit: (slug: string, lessonId: string | number) =>
    `/v2/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/quiz/submit`,
  courseContentQuiz: (slug: string, contentId: string | number, quizId?: string | number) =>
    `/v2/courses/${encodeURIComponent(slug)}/contents/${contentId}${quizId == null ? "/quiz" : `/quizzes/${quizId}`}`,
  courseContentQuizSubmit: (slug: string, contentId: string | number, quizId?: string | number) =>
    `/v2/courses/${encodeURIComponent(slug)}/contents/${contentId}${quizId == null ? "/quiz/submit" : `/quizzes/${quizId}/submit`}`,
  stageExamDetails: (slug: string, stageId: number, quizId: number) =>
    `/v2/courses/${encodeURIComponent(slug)}/contents/${stageId}/stage-exams/${quizId}`,
  stageExam: (slug: string, stageId: string | number) =>
    `/v2/courses/${encodeURIComponent(slug)}/contents/${stageId}/stage-exam`,
  submitStageExam: (slug: string, stageId: string | number) =>
    `/v2/courses/${encodeURIComponent(slug)}/contents/${stageId}/stage-exam/submit`,
  courseFinalExam: (slug: string) => `/v2/courses/${encodeURIComponent(slug)}/final-exam`,
  submitCourseFinalExam: (slug: string) => `/v2/courses/${encodeURIComponent(slug)}/final-exam/submit`,
  courseLessonDescription: (slug: string, lessonId: string | number) =>
    `/v2/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/description`,
  courseLessonComplete: (slug: string, lessonId: string | number) =>
    `/v2/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/complete`,
  courseCertificate: (slug: string) => `/v2/courses/${encodeURIComponent(slug)}/certificate`,
  courseInterestList: "/v2/courses/list",
  similarProducts: (category: CatalogSectionKey, slug: string) =>
    `${CATALOG_API_ENDPOINTS[category]}/${encodeURIComponent(slug)}/similar`,
  productDetails: (category: CatalogSectionKey, slug: string) =>
    `${CATALOG_API_ENDPOINTS[category]}/${encodeURIComponent(slug)}/details`,
  favouriteToggle: "/v2/favourites/toggle",
  favouriteList: {
    books: "/v2/favourites/books",
    courses: "/v2/favourites/courses",
    services: "/v2/favourites/services",
    activities: "/v2/favourites/activities",
    guides: "/v2/favourites/evidences",
  } satisfies Record<CatalogSectionKey, string>,
  rate: "/v2/rate",
} as const;
