import type {
  OrganizationStudentStagesCourse,
  OrganizationStudentStagesSummary,
} from "./progress";
import type { OrganizationTeachersPagination } from "./teachers";

export type OrganizationTeacherFoundationCourse = {
  slug: string;
  title: string;
  status?: string;
  status_label?: string;
  progress_percentage?: number;
  completed_stages_count?: number;
  total_stages_count?: number;
  completed_lessons_count?: number;
  total_lessons_count?: number;
  pending_review_count?: number;
  is_completed?: boolean;
  final_exam_status?: string | null;
  final_exam_status_label?: string | null;
};

export type OrganizationTeacherFoundationProgress = {
  teacher?: {
    slug: string;
    name: string;
    email?: string | null;
  };
  status: string;
  status_label: string;
  progress_percentage: number;
  completed_courses_count: number;
  total_courses_count: number;
  pending_review_count?: number;
  is_fully_activated: boolean;
  courses: OrganizationTeacherFoundationCourse[];
};

export type OrganizationTeacherFoundationCorrectionItem = {
  slug: string;
  title: string;
  quiz_title?: string | null;
  submission_type?: string;
  submission_type_label?: string;
  status: "pending" | "passed" | "failed" | "accepted" | "rejected" | string;
  status_label: string;
  score: number | null;
  correct_answers?: number | null;
  total_questions?: number;
  needs_review?: boolean;
  submitted_at: string | null;
  reviewed_at?: string | null;
  teacher: {
    slug: string;
    name: string;
  } | null;
  course: {
    slug: string;
    title: string;
  } | null;
  stage?: {
    id?: number;
    title: string;
  } | null;
};

export type OrganizationTeacherFoundationCorrectionsResponse = {
  success: boolean;
  message: string;
  data: OrganizationTeacherFoundationCorrectionItem[];
  pagination: OrganizationTeachersPagination;
  timestamp?: string;
};

export type OrganizationTeacherFoundationCorrectionAnswer = {
  id: number;
  answer_text: string;
  is_correct?: boolean;
  is_selected?: boolean;
};

export type OrganizationTeacherFoundationCorrectionQuestion = {
  question_id: number;
  question_text: string;
  type: "choice" | "essay" | "image" | "audio" | "video" | "file" | string;
  type_label?: string;
  image?: string | null;
  answer_id?: number | null;
  selected_answer_text?: string | null;
  text_answer?: string | null;
  file?: string | null;
  answers?: OrganizationTeacherFoundationCorrectionAnswer[];
  is_correct: boolean | null;
  needs_review: boolean;
  admin_comment: string | null;
};

export type OrganizationTeacherFoundationCorrectionDetail = {
  slug: string;
  title: string;
  submission_type?: string;
  submission_type_label?: string;
  status: string;
  status_label: string;
  score: number | null;
  passing_percentage?: number | null;
  correct_answers?: number | null;
  total_questions: number;
  needs_review: boolean;
  feedback?: string | null;
  submitted_at: string | null;
  reviewed_at?: string | null;
  reviewed_by_name?: string | null;
  reviewed_by_type?: string | null;
  teacher: {
    slug: string;
    name: string;
    email?: string | null;
  } | null;
  course: {
    slug: string;
    title: string;
  } | null;
  stage?: {
    id?: number;
    title: string;
  } | null;
  questions: OrganizationTeacherFoundationCorrectionQuestion[];
};

export type OrganizationTeacherFoundationGrade = {
  question_id: number;
  is_correct: boolean;
  comment?: string;
};

export type OrganizationTeacherFoundationStageExam = {
  quiz_id: number;
  type?: string;
  exam_type?: "lesson" | "content" | "stage" | "final" | string;
  lesson_id?: number | null;
  lesson_title?: string | null;
  category?: string | null;
  category_label?: string | null;
  title?: string | null;
  passing_percentage?: number | null;
  attempts_count?: number;
  is_passed?: boolean;
  needs_review?: boolean;
  status: string;
  status_label?: string | null;
  score: number | null;
  attempt_slug?: string | null;
};

export type OrganizationTeacherFoundationStageItem = {
  id?: number | null;
  stage_id?: number | null;
  stage_number: number;
  title: string;
  is_final_stage?: boolean;
  is_completed?: boolean;
  progress_percentage?: number;
  total_exams?: number;
  completed_exams?: number;
  pending_review_count?: number;
  status?: string;
  exams: OrganizationTeacherFoundationStageExam[];
};

export type OrganizationTeacherFoundationStagesCourse = {
  slug: string;
  title: string;
  overview?: string | null;
  total_stages?: number;
  completed_stages?: number;
  total_exams?: number;
  completed_exams?: number;
  pending_review_count?: number;
  progress_percentage?: number;
  stages: OrganizationTeacherFoundationStageItem[];
  final_exam?: OrganizationTeacherFoundationStageExam | null;
};

export type OrganizationTeacherFoundationStagesData = {
  teacher?: {
    slug: string;
    name: string;
    email?: string | null;
    full_phone?: string | null;
  };
  summary: OrganizationStudentStagesSummary;
  courses: OrganizationTeacherFoundationStagesCourse[];
};
