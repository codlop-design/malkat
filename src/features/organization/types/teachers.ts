export type OrganizationCourse = {
  slug: string;
  title: string;
};

export type OrganizationTeacher = {
  slug: string;
  name: string;
  email: string;
  phone_code: string | null;
  phone: string | null;
  full_phone: string | null;
  is_active: boolean;
  status: "pending" | "accepted" | "rejected" | string;
  status_label: string;
  qualification?: {
    completed_steps: number;
    total_steps: number;
    progress_percentage: number;
  };
  foundation?: {
    status: string;
    status_label: string;
    progress_percentage: number;
    is_fully_activated?: boolean;
  } | null;
  students_count: number;
  students_progress_percentage: number;
  pending_corrections_count: number;
  courses: OrganizationCourse[];
  created_at: string | null;
};

export type OrganizationTeachersPagination = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
};

export type OrganizationTeachersListResponse = {
  success: boolean;
  message: string;
  data: OrganizationTeacher[];
  pagination: OrganizationTeachersPagination;
  timestamp: string;
};

export type OrganizationTeacherPayload = {
  name: string;
  email: string;
  phone_code: string;
  phone: string;
  course_slugs: string[];
};

export type OrganizationTeacherUpdatePayload = Omit<
  OrganizationTeacherPayload,
  "course_slugs"
> & {
  course_slugs?: string[];
};

export type OrganizationTeacherMutationResponse = {
  success: boolean;
  message: string;
  data: OrganizationTeacher;
  timestamp: string;
};

export type OrganizationCourseListResponse = {
  success: boolean;
  message: string;
  data: OrganizationCourse[];
  timestamp: string;
};
