import { VERSION } from "./version";

export const ORGANIZATION_API_ENDPOINTS = {
  dashboardSummary: `${VERSION}/organization/`,
  courses: `${VERSION}/organization/courses`,
  courseCertificate: (courseSlug: string) => `${VERSION}/courses/${encodeURIComponent(courseSlug)}/certificate`,
  teachers: `${VERSION}/organization/teachers`,
  teacherBySlug: (teacherSlug: string) =>
    `${VERSION}/organization/teachers/${encodeURIComponent(teacherSlug)}`,
  teacherToggleStatus: (teacherSlug: string) =>
    `${VERSION}/organization/teachers/${encodeURIComponent(teacherSlug)}/toggle-status`,
  teacherQualifications: `${VERSION}/organization/teachers/qualifications`,
  teacherQualificationsBySlug: (teacherSlug: string) =>
    `${VERSION}/organization/teachers/${encodeURIComponent(teacherSlug)}/qualifications`,
  teacherQualificationStepFile: (teacherSlug: string, stepSlug: string) =>
    `${VERSION}/organization/teachers/${encodeURIComponent(teacherSlug)}/qualifications/${encodeURIComponent(stepSlug)}/file`,
  teacherQualificationReview: (teacherSlug: string) =>
    `${VERSION}/organization/teachers/${encodeURIComponent(teacherSlug)}/qualifications/review`,
  teacherQualificationStepReview: (teacherSlug: string, stepSlug: string) =>
    `${VERSION}/organization/teachers/${encodeURIComponent(teacherSlug)}/qualifications/${encodeURIComponent(stepSlug)}/review`,
  teacherStudentsProgress: (teacherSlug: string) =>
    `${VERSION}/organization/teachers/${encodeURIComponent(teacherSlug)}/students`,
  students: `${VERSION}/organization/students`,
  studentBySlug: (studentSlug: string) =>
    `${VERSION}/organization/students/${encodeURIComponent(studentSlug)}`,
  studentStages: (studentSlug: string) =>
    `${VERSION}/organization/students/${encodeURIComponent(studentSlug)}/stages`,
  studentToggleStatus: (studentSlug: string) =>
    `${VERSION}/organization/students/${encodeURIComponent(studentSlug)}/toggle-status`,
  corrections: `${VERSION}/organization/corrections`,
  certificates: `${VERSION}/organization/certificates`,
  settings: `${VERSION}/organization/settings`,
  correctionBySlug: (correctionSlug: string) =>
    `${VERSION}/organization/corrections/${encodeURIComponent(correctionSlug)}`,
} as const;
