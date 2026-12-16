export type CourseLesson = {
  id: number;
  number: number;
  title: string;
  subtitle: string;
  type: string;
  typeLabel: string;
  description: string | null;
  isLocked: boolean;
  lockedMessage: string | null;
  hasQuiz: boolean;
  isPassed: boolean;
  isCompleted: boolean;
  completedAt: string | null;
  fileUrl: string | null;
};

export type CourseStageExam = {
  id: number;
  title: string;
  isLocked: boolean;
  isPassed: boolean;
  needsReview: boolean;
  status: string | null;
  statusLabel: string | null;
  feedback: string | null;
};

export type CourseStageContentExam = {
  id: number;
  title: string;
  isLocked: boolean;
  isPassed: boolean;
  needsReview: boolean;
  status: string | null;
  statusLabel: string | null;
};

export type CourseStageContentItem =
  | { kind: "lesson"; lesson: CourseLesson }
  | { kind: "exam"; exam: CourseStageContentExam };

export type CourseStage = {
  id: number;
  number: number;
  title: string;
  isActive: boolean;
  isFinalStage: boolean;
  status: string;
  statusLabel: string;
  progressPercentage: number;
  completedItems: number;
  totalItems: number;
  completedLessons: number;
  totalLessons: number;
  lessons: CourseLesson[];
  contentItems: CourseStageContentItem[];
  contentExams: CourseStageContentExam[];
  stageExams: (CourseStageExam & { categories: string[] })[];
  exam: CourseStageExam | null;
};

export type CourseQuizAnswer = {
  id: number;
  text: string;
  image: string | null;
  isCorrect: boolean;
  isSelected?: boolean;
};

export type CourseQuizQuestion = {
  id: number;
  text: string;
  image: string | null;
  category: "assessment" | "performance_task";
  type: "choice" | "essay" | "image" | "audio" | "video" | "file";
  typeLabel: string;
  requiresStudentUpload: boolean;
  studentHint: string | null;
  upload: { accept: string; mimes: string[]; maxKilobytes: number } | null;
  submittedText?: string | null;
  submittedFile?: string | null;
  needsReview?: boolean;
  adminComment?: string | null;
  answers: CourseQuizAnswer[];
};

export type CourseQuizAttempt = {
  id?: number;
  status: "pending" | "accepted" | "rejected" | null;
  statusLabel: string;
  feedback: string | null;
  createdAt: string | null;
  reviewedAt: string | null;
  needsReview: boolean;
  passed: boolean;
  questions: CourseQuizQuestion[];
};

export type CourseQuiz = {
  id: number;
  title: string;
  totalQuestions: number;
  passingPercentage: number;
  questions: CourseQuizQuestion[];
  lastAttempt: CourseQuizAttempt | null;
};

export type CourseQuizReview = {
  message: string;
  title: string;
  questions: CourseQuizQuestion[];
  selections: Record<number, number>;
  correctAnswers: number;
  totalQuestions: number;
  score: number;
  passed: boolean;
  passingPercentage: number;
  attempt: CourseQuizAttempt;
};

export type CourseQuizLoadResult =
  | { mode: "active"; quiz: CourseQuiz }
  | { mode: "review"; review: CourseQuizReview };

export type CourseQuizSubmitResult = {
  id?: number;
  passed: boolean;
  score: number;
  correctAnswers: number;
  wrongAnswers: number;
  totalQuestions: number;
  passingPercentage: number;
  message: string;
  stagePassed?: boolean;
  certificateUrl?: string | null;
  attempt: CourseQuizAttempt | null;
  submittedQuestions: CourseQuizQuestion[];
};

export type CourseLessonDescription = {
  id: number;
  title: string;
  description: string;
};

export type CourseCertificate = {
  courseName: string;
  userName: string;
  certificateNumber?: string | null;
  score?: number | null;
  grade?: string | null;
  issuedAt: string;
  issuedAtHijri?: string | null;
  logo: string;
};

export type CourseCertificateResult = {
  earned: boolean;
  message: string;
  certificate: CourseCertificate | null;
};
