import type { OrganizationTeachersPagination } from "./teachers";

export type OrganizationTeacherStudentCourseProgress = {
  slug: string;
  title: string;
  completed_lessons: number;
  total_lessons: number;
  progress_percentage: number;
};

export type OrganizationTeacherStudentProgress = {
  slug: string;
  name: string;
  email: string;
  full_phone: string;
  is_active: boolean;
  progress_percentage: number;
  current_stage: string | null;
  last_submission_status: string | null;
  last_submission_status_label: string | null;
  courses: OrganizationTeacherStudentCourseProgress[];
  created_at: string | null;
};

export type OrganizationTeacherStudentsProgressResponse = {
  success: boolean;
  message: string;
  teacher: {
    slug: string;
    name: string;
    students_count: number;
    students_progress_percentage: number;
  };
  data: OrganizationTeacherStudentProgress[];
  pagination: OrganizationTeachersPagination;
  timestamp?: string;
};

export type OrganizationStudentProgress = {
  slug: string;
  name: string;
  email: string;
  phone_code: string | null;
  phone: string;
  full_phone: string;
  is_active: boolean;
  progress_percentage: number;
  current_stage: string | null;
  last_submission_status: "pending" | "accepted" | "rejected" | null;
  last_submission_status_label: string | null;
  teacher: { slug: string; name: string } | null;
  courses: Array<{ slug: string; title: string } & Partial<OrganizationStudentCourseProgress>>;
  created_at: string | null;
  status?: "active" | "inactive" | string;
  status_label?: string;
  teachers_count?: number;
  courses_count?: number;
  current_stage_number?: number;
  completed_stages?: number;
  total_stages?: number;
  progress_summary?: string;
  average_score?: number | null;
  grade?: string | null;
  grade_label?: string | null;
  submissions_count?: number;
  submissions_total?: number;
  pending_review_count?: number;
  last_activity_at?: string | null;
  recent_submissions?: OrganizationStudentRecentSubmission[];
};

export type OrganizationStudentStage = {
  stage_number: number;
  title: string;
  status: "completed" | "in_progress" | "pending" | "rejected" | "locked" | string;
  status_label: string;
  progress_percentage: number;
  score: number | null;
  pending_item_title: string | null;
  status_hint: string | null;
  is_current: boolean;
};

export type OrganizationStudentRecentSubmission = {
  slug: string;
  title: string;
  stage_title: string;
  stage_number: number;
  submission_type: "assessment" | "performance_task" | "final_assessment" | string;
  submission_type_label: string;
  template_type: string;
  template_type_label: string;
  status: "pending" | "accepted" | "rejected" | string;
  status_label: string;
  score: number | null;
  correct_answers: number | null;
  total_questions: number;
  needs_review: boolean;
  submitted_at: string | null;
};

export type OrganizationStudentCourseProgress = {
  slug: string;
  title: string;
  progress_percentage: number;
  completed_stages: number;
  total_stages: number;
  current_stage: string | null;
  current_stage_number: number;
  stages: OrganizationStudentStage[];
};

export type OrganizationStudentProgressResponse = {
  success: boolean;
  message: string;
  data: OrganizationStudentProgress;
  timestamp?: string;
};

export type OrganizationStudentsListParams = {
  page: number;
  per_page: number;
  search?: string;
  teacher_slug?: string;
  is_active?: boolean;
};

export type OrganizationStudentsListResponse = {
  success: boolean;
  message: string;
  data: OrganizationStudentProgress[];
  pagination: OrganizationTeachersPagination;
  timestamp?: string;
};

export type OrganizationStudentPayload = {
  name: string;
  email: string;
  phone_code: string;
  phone: string;
  teacher_slug: string;
  course_slugs: string[];
};

export type OrganizationStudentUpdatePayload = Partial<OrganizationStudentPayload>;

export type OrganizationStudentMutationResponse = {
  success: boolean;
  message: string;
  data: OrganizationStudentProgress;
  timestamp?: string;
};

export type OrganizationStudentCorrection = {
  slug: string;
  student: {
    slug: string;
    name: string;
    email: string | null;
    full_phone: string;
  } | null;
  teacher: { slug: string; name: string } | null;
  course: { slug: string; title: string } | null;
  stage: { id: number; title: string } | null;
  exam_title: string;
  score: number;
  passing_percentage: number;
  correct_answers: number;
  total_questions: number;
  passed: boolean;
  needs_review: boolean;
  status: "pending" | "passed" | "failed";
  status_label: string;
  reviewed_by_type: "admin" | "organization" | "teacher" | null;
  reviewed_by_name: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  questions?: OrganizationCorrectionQuestion[];
};

export type OrganizationCorrectionAnswer = {
  id?: number;
  answer_text: string | null;
  image?: string | null;
  is_correct: boolean;
  is_selected: boolean;
};

export type OrganizationCorrectionQuestion = {
  question_id: number;
  type: "choice" | "essay" | "image" | "audio" | "video" | "file" | string;
  type_label: string;
  question_text: string | null;
  question_image: string | null;
  is_correct: boolean;
  needs_review: boolean;
  text_answer: string | null;
  file: string | null;
  answers: OrganizationCorrectionAnswer[];
  admin_comment: string | null;
};

export type OrganizationCorrectionGrade = {
  question_id: number;
  is_correct: boolean;
  admin_comment?: string | null;
};

export type OrganizationStudentCorrectionsResponse = {
  success: boolean;
  message: string;
  data: OrganizationStudentCorrection[];
  pagination: OrganizationTeachersPagination;
  timestamp?: string;
};

export type OrganizationStudentStageExam = {
  quiz_id: number;
  type: string;
  category?: string | null;
  title?: string | null;
  status: string;
  score: number | null;
  attempt_slug: string | null;
};

export type OrganizationStudentStageItem = {
  stage_id: number | null;
  stage_number: number;
  title: string;
  is_final_stage: boolean;
  status: string;
  exams: OrganizationStudentStageExam[];
};

export type OrganizationStudentStagesCourse = {
  slug: string;
  title: string;
  stages: OrganizationStudentStageItem[];
};

export type OrganizationStudentStagesSummary = {
  courses_count: number;
  total_stages: number;
  completed_stages: number;
  total_exams: number;
  completed_exams: number;
  pending_review_count: number;
  progress_percentage: number;
};

export type OrganizationStudentStagesData = {
  student: {
    slug: string;
    name: string;
    teacher: { slug: string; name: string } | null;
  };
  summary: OrganizationStudentStagesSummary;
  courses: OrganizationStudentStagesCourse[];
};
