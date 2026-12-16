export interface CourseStageLessonApi {
  id: number;
  title: string;
  subtitle?: string | null;
  type?: string;
  type_label?: string;
  is_locked: boolean;
  locked_message?: string | null;
  description?: string | null;
  file?: string | null;
  has_quiz: boolean;
  is_passed?: boolean;
  is_completed?: boolean;
  completed_at?: string | null;
}

export interface CourseStageExamApi {
  category?: string | null;
  categories?: string[];
  id: number;
  title: string;
  has_quiz: boolean;
  is_locked: boolean;
  is_passed: boolean;
  needs_review?: boolean;
  status?: string | null;
  status_label?: string | null;
  feedback?: string | null;
}

export interface CourseStageContentExamApi extends CourseStageExamApi {
  position?: number;
}

export type CourseStageItemApi =
  | ({ kind: "lesson"; position?: number } & CourseStageLessonApi)
  | ({ kind: "exam"; position?: number } & CourseStageContentExamApi);

export interface CourseStageApi {
  id: number;
  title: string;
  stage_number?: number;
  is_active?: boolean;
  is_final_stage?: boolean;
  status?: string;
  status_label?: string;
  progress_percentage?: number;
  completed_items?: number;
  total_items?: number;
  completed_lessons?: number;
  total_lessons?: number;
  lessons: CourseStageLessonApi[];
  /** Legacy single-exam field. */
  exam?: CourseStageExamApi | null;
  stage_exam?: CourseStageExamApi | null;
  stage_exams?: CourseStageExamApi[];
  /** Ordered mixture of lessons and standalone quizzes (V2). */
  items?: CourseStageItemApi[];
  exams?: CourseStageContentExamApi[];
}

export interface StudentCourseStagesSummaryApi {
  slug: string;
  title: string;
  overview: string | null;
  image: string | null;
  age_group: string | null;
  stages_count: number | null;
  is_enrolled: boolean;
  progress_percentage: number;
  completed_stages: number;
  total_stages: number;
  current_stage: string | null;
  current_stage_number: number;
  final_exam?: CourseFinalExamSummaryApi | null;
}

export interface CourseFinalExamSummaryApi {
  id: number;
  title: string;
  has_quiz: boolean;
  is_locked: boolean;
  is_passed: boolean;
  needs_review: boolean;
  status?: string | null;
  status_label?: string | null;
  feedback?: string | null;
  locked_message?: string | null;
}

export interface CourseStagesApiResponse {
  success?: boolean;
  message?: string;
  course?: StudentCourseStagesSummaryApi;
  data?: CourseStageApi[];
  pagination?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
  };
}

export interface CourseQuizAnswerApi {
  id: number;
  answer: string | null;
  is_correct?: boolean;
  image?: string | null;
}

export interface CourseQuizQuestionApi {
  id: number;
  question: string | null;
  image?: string | null;
  category: "assessment" | "performance_task";
  category_label?: string;
  type: "choice" | "essay" | "image" | "audio" | "video" | "file";
  type_label?: string;
  requires_choices: boolean;
  requires_student_upload: boolean;
  student_hint?: string | null;
  upload?: { accept: string; mimes: string[]; max_kilobytes: number } | null;
  answers: CourseQuizAnswerApi[];
}

export interface CourseQuizApiPayload {
  id?: number;
  title: string;
  passing_percentage: number;
  questions_count: number;
  category?: "assessment" | "performance_task";
  categories?: Array<{
    value: "assessment" | "performance_task";
    label: string;
    questions_count: number;
  }>;
  questions: CourseQuizQuestionApi[];
  last_attempt?: CourseQuizAttemptApi | null;
}

export interface CourseQuizAttemptApi {
  id?: number;
  score?: number;
  total_questions?: number;
  correct_answers?: number;
  wrong_answers?: number;
  passed?: boolean;
  needs_review?: boolean;
  status?: "pending" | "accepted" | "rejected" | string;
  status_label?: string | null;
  feedback?: string | null;
  created_at?: string | null;
  reviewed_at?: string | null;
  reviewed_by_name?: string | null;
  reviewed_by_type?: string | null;
  snapshot?: CourseQuizSnapshotItemApi[];
}

export interface CourseQuizApiResponse {
  success?: boolean;
  message?: string;
  data?: CourseQuizApiPayload | CourseQuizSnapshotPayload;
}

export interface CourseQuizSnapshotAnswerApi {
  id: number;
  answer_text: string | null;
  image?: string | null;
  is_correct: boolean;
  is_selected?: boolean;
}

export interface CourseQuizSnapshotItemApi {
  question_id: number;
  category?: "assessment" | "performance_task";
  type?: "choice" | "essay" | "image" | "audio" | "video" | "file";
  question_text: string | null;
  image?: string | null;
  question_image?: string | null;
  user_answer_id?: number | null;
  correct_answer_id?: number | null;
  is_correct: boolean;
  needs_review?: boolean;
  text_answer?: string | null;
  file?: string | null;
  admin_comment?: string | null;
  answers?: CourseQuizSnapshotAnswerApi[] | null;
}

export interface CourseQuizSnapshotPayload extends CourseQuizAttemptApi {
  snapshot: CourseQuizSnapshotItemApi[];
  passing_percentage?: number;
}

export interface CourseQuizSubmitApiResponse {
  success?: boolean;
  message?: string;
  data?: {
    id?: number;
    score: number;
    correct_answers: number;
    wrong_answers?: number;
    total_questions: number;
    passed: boolean;
    passing_percentage: number;
    stage_passed?: boolean;
    certificate_url?: string | null;
    needs_review?: boolean;
    status?: "pending" | "accepted" | "rejected" | string;
    status_label?: string | null;
    feedback?: string | null;
    created_at?: string | null;
    reviewed_at?: string | null;
    snapshot?: CourseQuizSnapshotItemApi[];
  };
}

export interface CourseLessonDescriptionApi {
  id: number;
  title: string;
  description: string;
}

export interface CourseLessonDescriptionApiResponse {
  success?: boolean;
  message?: string;
  data?: CourseLessonDescriptionApi;
}

export interface CourseLessonCompletionApiResponse {
  success?: boolean;
  message?: string;
  data?: {
    lesson_id: number;
    is_completed: boolean;
    completed_at: string | null;
  };
}

export interface CourseCertificateApi {
  course_name: string;
  user_name: string;
  certificate_number?: string | null;
  score?: number | null;
  grade?: string | null;
  issued_at: string;
  issued_at_hijri?: string | null;
  logo?: string | null;
}

export interface CourseCertificateApiResponse {
  success?: boolean;
  message?: string;
  data?: {
    earned?: boolean;
    certificate?: CourseCertificateApi | null;
  } | null;
}
