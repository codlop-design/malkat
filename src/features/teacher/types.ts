export type TeacherCourseSummary = {
  slug: string;
  title: string;
};

export type TeacherQualificationStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "approved"
  | string;

export type TeacherQualificationItem = {
  slug: string;
  title?: string | null;
  type: string | null;
  file_url: string | null;
  value?: string | null;
  status: TeacherQualificationStatus;
  status_label: string;
  rejection_reason: string | null;
  submitted_at: string | null;
};

export type TeacherQualificationData = {
  status: TeacherQualificationStatus | null;
  status_label: string | null;
  items: TeacherQualificationItem[];
};

export type TeacherPagination = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
};

export type TeacherStudentCourse = {
  slug: string;
  title: string;
  completed_lessons?: number;
  total_lessons?: number;
  progress_percentage?: number;
};

export type TeacherStudentItem = {
  slug: string;
  name: string;
  email: string;
  phone_code: string | null;
  phone: string | null;
  full_phone: string | null;
  is_active: boolean;
  progress_percentage: number;
  current_stage: string | null;
  last_submission_status: string | null;
  last_submission_status_label: string | null;
  courses: TeacherStudentCourse[];
  created_at: string | null;
};

export type TeacherStudentsListData = {
  items: TeacherStudentItem[];
  meta: {
    students_count: number;
    max_students: number;
  };
  pagination: TeacherPagination;
};

export type TeacherStudentFormPayload = {
  name: string;
  email: string;
  phone_code?: string;
  phone: string;
  course_slugs: string[];
};

export type TeacherCorrectionChoice = {
  answer_id?: number;
  answer_text?: string;
  is_selected?: boolean;
  is_correct?: boolean;
};

export type TeacherCorrectionQuestion = {
  question_id: number;
  type: string;
  type_label: string;
  question_text: string | null;
  question_image: string | null;
  is_correct: boolean;
  needs_review: boolean;
  text_answer: string | null;
  file: string | null;
  answers: TeacherCorrectionChoice[];
  admin_comment: string | null;
};

export type TeacherCorrectionItem = {
  slug: string;
  student: { slug: string; name: string } | null;
  course: { slug: string; title: string } | null;
  stage_title: string | null;
  title: string;
  submission_type: string;
  template_type: string;
  score: number;
  passing_percentage: number;
  correct_answers: number;
  total_questions: number;
  passed: boolean;
  needs_review: boolean;
  status: string;
  status_label: string;
  reviewed_by_type: string | null;
  reviewed_by_name: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  questions?: TeacherCorrectionQuestion[];
};

export type TeacherCorrectionsListData = {
  items: TeacherCorrectionItem[];
  pagination: TeacherPagination;
};

export type TeacherCorrectionSubmitQuestion = {
  question_id: number;
  is_correct: boolean;
  admin_comment?: string | null;
};

export type TeacherReportSummary = {
  students_count: number;
  overall_progress_percentage: number;
  pending_corrections_count: number;
  late_submissions_count: number;
};

export type TeacherReportStudentRow = {
  slug: string;
  name: string;
  current_stage: string | null;
  progress_percentage: number;
  pending_submissions: number;
  late_submissions: number;
};

export type TeacherReportPendingCorrection = {
  slug: string;
  student_name: string | null;
  title: string | null;
  submission_type: string;
  submitted_at: string | null;
};

export type TeacherReportLateSubmission = {
  slug?: string | null;
  student_slug: string | null;
  student_name: string | null;
  stage_title: string | null;
  task_title: string | null;
  submitted_at?: string | null;
  due_at: string | null;
};

export type TeacherReportData = {
  summary: TeacherReportSummary;
  students: TeacherReportStudentRow[];
  pending_corrections: TeacherReportPendingCorrection[];
  late_submissions: TeacherReportLateSubmission[];
};

export type TeacherFoundationStatus =
  | "locked"
  | "in_progress"
  | "pending"
  | "pending_review"
  | "accepted"
  | "completed"
  | "rejected"
  | string;

export type TeacherFoundationSummary = {
  status: TeacherFoundationStatus;
  status_label: string;
  progress_percentage: number;
  completed_courses_count: number;
  total_courses_count: number;
  pending_review_count: number;
  is_fully_activated: boolean;
};

export type TeacherFoundationCourse = {
  slug: string;
  title: string;
  image?: string | null;
  status?: string | null;
  status_label?: string | null;
  progress_percentage?: number;
  completed_stages?: number;
  total_stages?: number;
};

export type TeacherFoundationData = TeacherFoundationSummary & {
  courses: TeacherFoundationCourse[];
};

export type TeacherDashboardSummary = {
  qualification_status: TeacherQualificationStatus | null;
  qualification_status_label: string | null;
  foundation?: TeacherFoundationSummary | null;
  courses: TeacherCourseSummary[];
  students_count: number;
  max_students: number;
  overall_progress_percentage: number;
  pending_corrections_count: number;
  late_submissions_count?: number;
};
