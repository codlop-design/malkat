import { PRODUCT_API_ENDPOINTS } from "@/src/constants/api";
import "server-only";

import { CATALOG_REVALIDATE_SECONDS } from "@/src/features/products/api/catalogList.types";
import { getProductDetails } from "@/src/features/products/api/getProductDetails";
import { mapCourseStagesResponse } from "@/src/features/products/mapCourseStages";
import type { CourseStage } from "@/src/features/products/data/courseStages";
import type {
  CourseStagesApiResponse,
  StudentCourseStagesSummaryApi,
} from "@/src/features/products/types/courseStagesApi";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type StudentCourseLearningData = {
  course: StudentCourseStagesSummaryApi;
  stages: CourseStage[];
};

export async function getStudentCourseLearningData(
  slug: string,
): Promise<StudentCourseLearningData | null> {
  if (!API_URL) return null;

  try {
    const fetchOptions = await getServerApiFetchOptions(
      CATALOG_REVALIDATE_SECONDS,
    );
    const endpoint = `${API_URL}${PRODUCT_API_ENDPOINTS.courseStages(slug)}?per_page=100`;
    const [response, productDetails] = await Promise.all([
      fetch(endpoint, fetchOptions),
      getProductDetails("courses", slug),
    ]);

    if (!response.ok) return null;

    const payload = (await response.json()) as CourseStagesApiResponse;
    if (
      payload.success !== true ||
      !payload.course ||
      payload.course.slug !== slug ||
      payload.course.is_enrolled !== true
    ) {
      return null;
    }

    const detailImage = productDetails?.product.category === "courses"
      ? productDetails.product.data.imageSrc
      : null;

    return {
      course: {
        ...payload.course,
        image: detailImage || payload.course.image,
      },
      stages: mapCourseStagesResponse(payload),
    };
  } catch {
    return null;
  }
}
