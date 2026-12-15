export const ORGANIZATION_API_ENDPOINTS = {
  dashboardSummary: "/v2/organization/",
  courses: "/v2/organization/courses",
  courseCertificate: (courseSlug: string) => `/v2/courses/${encodeURIComponent(courseSlug)}/certificate`,
  teachers: "/v2/organization/teachers",
  teacherBySlug: (teacherSlug: string) =>
    `/v2/organization/teachers/${encodeURIComponent(teacherSlug)}`,
  teacherToggleStatus: (teacherSlug: string) =>
    `/v2/organization/teachers/${encodeURIComponent(teacherSlug)}/toggle-status`,
  teacherQualifications: "/v2/organization/teachers/qualifications",
  teacherQualificationsBySlug: (teacherSlug: string) =>
    `/v2/organization/teachers/${encodeURIComponent(teacherSlug)}/qualifications`,
  teacherQualificationStepFile: (teacherSlug: string, stepSlug: string) =>
    `/v2/organization/teachers/${encodeURIComponent(teacherSlug)}/qualifications/${encodeURIComponent(stepSlug)}/file`,
  teacherQualificationReview: (teacherSlug: string) =>
    `/v2/organization/teachers/${encodeURIComponent(teacherSlug)}/qualifications/review`,
  teacherQualificationStepReview: (teacherSlug: string, stepSlug: string) =>
    `/v2/organization/teachers/${encodeURIComponent(teacherSlug)}/qualifications/${encodeURIComponent(stepSlug)}/review`,
  teacherStudentsProgress: (teacherSlug: string) =>
    `/v2/organization/teachers/${encodeURIComponent(teacherSlug)}/students`,
  students: "/v2/organization/students",
  studentBySlug: (studentSlug: string) =>
    `/v2/organization/students/${encodeURIComponent(studentSlug)}`,
  studentToggleStatus: (studentSlug: string) =>
    `/v2/organization/students/${encodeURIComponent(studentSlug)}/toggle-status`,
  corrections: "/v2/organization/corrections",
  certificates: "/v2/organization/certificates",
  correctionBySlug: (correctionSlug: string) =>
    `/v2/organization/corrections/${encodeURIComponent(correctionSlug)}`,
} as const;
