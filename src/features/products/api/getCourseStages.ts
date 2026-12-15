import { PRODUCT_API_ENDPOINTS } from "@/src/constants/api";
import "server-only";

import { CATALOG_REVALIDATE_SECONDS } from "@/src/features/products/api/catalogList.types";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";
import {
  mapCourseStagesResponse,
} from "@/src/features/products/mapCourseStages";
import type { CourseStage } from "@/src/features/products/data/courseStages";
import type { CourseStagesApiResponse } from "@/src/features/products/types/courseStagesApi";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getCourseStages(
  slug: string,
): Promise<{ stages: CourseStage[]; enrolled: boolean } | null> {
  try {
    const fetchOptions = await getServerApiFetchOptions(CATALOG_REVALIDATE_SECONDS);
    const endpoint = `${API_URL}${PRODUCT_API_ENDPOINTS.courseStages(slug)}`;

    const response = await fetch(endpoint, fetchOptions);

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as CourseStagesApiResponse;

    if (json.success === false) {
      return null;
    }

    return { stages: mapCourseStagesResponse(json), enrolled: json.course?.is_enrolled === true };
  } catch {
    return null;
  }
}
