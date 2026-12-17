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
  studentToggleStatus: (studentSlug: string) =>
    `${VERSION}/teacher/students/${encodeURIComponent(studentSlug)}/toggle-status`,
  corrections: `${VERSION}/teacher/corrections`,
  correctionBySlug: (correctionSlug: string) =>
    `${VERSION}/teacher/corrections/${encodeURIComponent(correctionSlug)}`,
  reports: `${VERSION}/teacher/reports`,
} as const;
