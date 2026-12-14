export const TEACHER_API_ENDPOINTS = {
  dashboard: "/v2/teacher",
  courses: "/v2/teacher/courses",
  qualification: "/v2/teacher/qualification",
  qualificationReupload: (itemSlug: string) =>
    `/v2/teacher/qualification/${encodeURIComponent(itemSlug)}`,
  students: "/v2/teacher/students",
  studentBySlug: (studentSlug: string) =>
    `/v2/teacher/students/${encodeURIComponent(studentSlug)}`,
  studentToggleStatus: (studentSlug: string) =>
    `/v2/teacher/students/${encodeURIComponent(studentSlug)}/toggle-status`,
  corrections: "/v2/teacher/corrections",
  correctionBySlug: (correctionSlug: string) =>
    `/v2/teacher/corrections/${encodeURIComponent(correctionSlug)}`,
  reports: "/v2/teacher/reports",
} as const;
