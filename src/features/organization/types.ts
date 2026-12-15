export type OrganizationCourseSummary = {
  slug: string;
  title: string;
};

export type OrganizationDashboardSummary = {
  courses: OrganizationCourseSummary[];
  teachers_count: number;
  students_count: number;
  overall_progress_percentage: number;
  pending_corrections_count: number;
};

export type OrganizationDashboardResponse = {
  success: boolean;
  message: string;
  data: OrganizationDashboardSummary;
  timestamp?: string;
};
