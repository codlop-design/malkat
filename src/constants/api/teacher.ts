import { VERSION } from "./version";

export const TEACHER_API_ENDPOINTS = {
  dashboard: `${VERSION}/teacher`,
  courses: `${VERSION}/teacher/courses`,
  qualification: `${VERSION}/teacher/qualification`,
  qualificationReupload: (itemSlug: string) =>
    `${VERSION}/teacher/qualification/${encodeURIComponent(itemSlug)}`,
  qualificationVideoChunksInit: `${VERSION}/teacher/qualification/video/chunks`,
  qualificationVideoChunkUpload: (uploadId: string, chunkIndex: number) =>
    `${VERSION}/teacher/qualification/video/chunks/${encodeURIComponent(uploadId)}/${chunkIndex}`,
  qualificationVideoChunksComplete: (uploadId: string) =>
    `${VERSION}/teacher/qualification/video/chunks/${encodeURIComponent(uploadId)}/complete`,
  students: `${VERSION}/teacher/students`,
  studentBySlug: (studentSlug: string) =>
    `${VERSION}/teacher/students/${encodeURIComponent(studentSlug)}`,
  studentStages: (studentSlug: string) =>
    `${VERSION}/teacher/students/${encodeURIComponent(studentSlug)}/stages`,
  studentToggleStatus: (studentSlug: string) =>
    `${VERSION}/teacher/students/${encodeURIComponent(studentSlug)}/toggle-status`,
  corrections: `${VERSION}/teacher/corrections`,
  correctionBySlug: (correctionSlug: string) =>
    `${VERSION}/teacher/corrections/${encodeURIComponent(correctionSlug)}`,
  reports: `${VERSION}/teacher/reports`,
  foundation: `${VERSION}/teacher/foundation`,
  foundationCourseStages: (slug: string) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/stages`,
  foundationLessonDescription: (slug: string, lessonId: string | number) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/description`,
  foundationLessonComplete: (slug: string, lessonId: string | number) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/complete`,
  foundationLessonQuiz: (slug: string, lessonId: string | number) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/quiz`,
  foundationLessonQuizSubmit: (slug: string, lessonId: string | number) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/quiz/submit`,
  foundationContentQuiz: (
    slug: string,
    contentId: string | number,
    quizId: string | number,
  ) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/contents/${contentId}/quizzes/${quizId}`,
  foundationContentQuizSubmit: (
    slug: string,
    contentId: string | number,
    quizId: string | number,
  ) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/contents/${contentId}/quizzes/${quizId}/submit`,
  foundationStageExam: (
    slug: string,
    contentId: string | number,
    quizId: string | number,
  ) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/contents/${contentId}/stage-exams/${quizId}`,
  foundationStageExamSubmit: (
    slug: string,
    contentId: string | number,
    quizId: string | number,
  ) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/contents/${contentId}/stage-exams/${quizId}/submit`,
  foundationFinalExam: (slug: string) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/final-exam`,
  foundationFinalExamSubmit: (slug: string) =>
    `${VERSION}/teacher/foundation/courses/${encodeURIComponent(slug)}/final-exam/submit`,
} as const;
