export type StudentProgram = {
  slug: string;
  title: string;
  image: string | null;
  progressPercentage: number;
  completedStages: number;
  totalStages: number;
  currentStage: string | null;
  currentStageNumber: number;
};

export type EnrolledStudentCoursesPagination = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
};

export type EnrolledStudentCoursesResult = {
  items: StudentProgram[];
  pagination: EnrolledStudentCoursesPagination;
};
