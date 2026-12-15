export type TeacherQualificationStatus = "pending" | "accepted" | "rejected";
export type TeacherQualificationStatusValue = TeacherQualificationStatus | "unknown";

export type TeacherQualificationStep = {
  slug: string;
  title: string;
  type: string;
  is_completed: boolean;
  status: TeacherQualificationStatusValue;
  status_label: string;
  rejection_reason: string | null;
  file_url: string | null;
  submitted_at: string | null;
  value: string | null;
};

export type OrganizationTeacherQualification = {
  slug: string;
  name: string;
  email: string;
  full_phone: string;
  status: TeacherQualificationStatusValue;
  status_label: string;
  rejection_reason: string | null;
  completed_steps: number;
  total_steps: number;
  progress_percentage: number;
  steps: TeacherQualificationStep[];
};

export type TeacherQualificationsPagination = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
};

export type OrganizationTeacherQualificationsResponse = {
  success: boolean;
  message: string;
  data: OrganizationTeacherQualification[];
  pagination: TeacherQualificationsPagination;
  timestamp: string;
};

export type OrganizationTeacherQualificationResponse = {
  success: boolean;
  message: string;
  data: OrganizationTeacherQualification;
  timestamp: string;
};

export type ReviewTeacherQualificationResponse = {
  success: boolean;
  message: string;
  data: {
    teacher_slug: string;
    status: "accepted" | "rejected";
    status_label: string;
    rejection_reason: string | null;
  };
  timestamp: string;
};

export type ReviewTeacherQualificationStepResponse = {
  success: boolean;
  message: string;
  data: {
    teacher_slug: string;
    step_slug: string;
    status: "accepted" | "rejected";
    status_label: string;
    rejection_reason: string | null;
  };
  timestamp: string;
};

export type TeacherQualificationsParams = {
  page: number;
  per_page: number;
  search?: string;
  status?: TeacherQualificationStatus;
};
