import { CONTENT_API_ENDPOINTS } from "@/src/constants/api";
import { fetcher } from "@/src/lib/fetch";
import type { ServiceTypeApiItem } from "@/src/features/services/types";

export const SERVICE_TYPES_REVALIDATE_SECONDS = 60;

export async function getServiceTypes(): Promise<ServiceTypeApiItem[]> {
  const response = await fetcher<ServiceTypeApiItem[]>(CONTENT_API_ENDPOINTS.serviceTypes, {
    next: { revalidate: SERVICE_TYPES_REVALIDATE_SECONDS },
  });

  if (!response?.success) {
    return [];
  }

  return response.data ?? [];
}
