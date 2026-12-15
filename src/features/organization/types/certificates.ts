import type { OrganizationTeachersPagination } from "./teachers";

export type OrganizationCertificateStudent = {
  slug: string;
  name: string;
  email: string | null;
} | null;

export type OrganizationCertificateTeacher = {
  slug: string;
  name: string;
} | null;

export type OrganizationCertificate = {
  student: OrganizationCertificateStudent;
  teacher: OrganizationCertificateTeacher;
  course_slug: string | null;
  course_title: string | null;
  course_image: string | null;
  certificate_number: string;
  score: number;
  grade: string;
  issued_at: string | null;
  issued_at_hijri: string | null;
};

export type OrganizationCertificatesResponse = {
  success: boolean;
  message: string;
  data: OrganizationCertificate[];
  pagination: OrganizationTeachersPagination;
  timestamp?: string;
};

export type OrganizationCertificatesParams = {
  page?: number;
  per_page?: number;
  search?: string;
  student_slug?: string;
  teacher_slug?: string;
  course_slug?: string;
};
