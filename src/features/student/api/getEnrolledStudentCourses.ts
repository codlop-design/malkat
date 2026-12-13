import "server-only";

import type {
  EnrolledStudentCoursesPagination,
  EnrolledStudentCoursesResult,
  StudentProgram,
} from "@/src/features/student/types/program";
import { apiServer } from "@/src/lib/apiServer";

type EnrolledStudentCourseApiItem = {
  slug: string;
  title: string;
  image: string | null;
  progress_percentage: number;
  completed_stages: number;
  total_stages: number;
  current_stage: string | null;
  current_stage_number: number;
};

type EnrolledStudentCoursesApiResponse = {
  success: boolean;
  message: string;
  data: EnrolledStudentCourseApiItem[];
  pagination: EnrolledStudentCoursesPagination;
};

const ENROLLED_STUDENT_COURSES_ENDPOINT = "/v2/student/courses";
const PAGE_SIZE = 8;

function mapEnrolledCourse(course: EnrolledStudentCourseApiItem): StudentProgram {
  return {
    slug: course.slug,
    title: course.title,
    image: course.image,
    progressPercentage: course.progress_percentage,
    completedStages: course.completed_stages,
    totalStages: course.total_stages,
    currentStage: course.current_stage,
    currentStageNumber: course.current_stage_number,
  };
}

export async function getEnrolledStudentCourses(
  page = 1,
  search = "",
): Promise<EnrolledStudentCoursesResult | null> {
  try {
    const { data, status } = await apiServer.get<EnrolledStudentCoursesApiResponse>(
      ENROLLED_STUDENT_COURSES_ENDPOINT,
      {
        params: { search: search.trim(), page, per_page: PAGE_SIZE },
        validateStatus: () => true,
      },
    );

    if (status >= 400) {
      console.error("Unable to load enrolled student courses", {
        status,
        response: data,
      });
      return null;
    }

    if (!data?.success || !Array.isArray(data.data) || !data.pagination) {
      console.error("Unexpected enrolled student courses response", {
        status,
        response: data,
      });
      return null;
    }

    return {
      items: data.data.map(mapEnrolledCourse),
      pagination: data.pagination,
    };
  } catch (error) {
    console.error("Unable to load enrolled student courses:", error);
    return null;
  }
}
