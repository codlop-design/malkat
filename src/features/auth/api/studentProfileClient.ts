import { AUTH_API_ENDPOINTS } from "@/src/constants/api";
import { apiClient } from "@/src/lib/apiClient";

export type StudentCourse = {
  slug: string;
  title: string;
  image: string | null;
  progress_percentage: number;
  completed_stages: number;
  total_stages: number;
  current_stage: string | null;
  current_stage_number: number;
};

export type StudentCertificate = {
  course_slug: string;
  course_title: string;
  course_image: string | null;
  status: "issued" | "pending";
  status_label: string;
  certificate_number: string | null;
  issued_at: string | null;
  issued_at_hijri: string | null;
  score: number | null;
  grade: string | null;
  progress_percentage: number;
  completed_stages: number;
  total_stages: number;
  current_stage: string | null;
};
export type StudentAssessment = {
  slug: string;
  quiz_title: string | null;
  course_slug: string | null;
  course_title: string | null;
  score: number | null;
  status: "passed" | "pending" | "failed";
  status_label: string;
  can_review: boolean;
  can_retry: boolean;
};
export type StudentPage<T> = {
  data: T[];
  pagination: { current_page: number; last_page: number; total: number };
};
async function getStudentPage<T>(path: string, page: number, signal?: AbortSignal): Promise<StudentPage<T>> {
  const { data } = await apiClient.get<StudentPage<T> & { success?: boolean; message?: string }>(path, {
    params: { page, per_page: 15 }, signal,
  });
  if (data.success === false || !Array.isArray(data.data)) {
    throw new Error(data.message || "تعذر تحميل البيانات");
  }
  return data;
}
export const getStudentCertificates = (page: number, signal?: AbortSignal) =>
  getStudentPage<StudentCertificate>(AUTH_API_ENDPOINTS.studentCertificates, page, signal);

export const getStudentAssessments = (page: number, signal?: AbortSignal) =>
  getStudentPage<StudentAssessment>(AUTH_API_ENDPOINTS.studentAssessments, page, signal);

export const getStudentCourses = (page: number, signal?: AbortSignal) =>
  getStudentPage<StudentCourse>(AUTH_API_ENDPOINTS.studentCourses, page, signal);
