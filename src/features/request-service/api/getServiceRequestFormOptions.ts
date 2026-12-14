import { CONTENT_API_ENDPOINTS } from "@/src/constants/api";
import { getServiceTypes } from "@/src/features/services/api/getServiceTypes";
import { fetcher } from "@/src/lib/fetch";
import type {
  ServiceRequestFormOptions,
  ServiceRequestLookupOption,
} from "@/src/features/request-service/types";

export async function getServiceRequestFormOptions(): Promise<ServiceRequestFormOptions> {
  const [serviceTypes, groupsResponse] = await Promise.all([
    getServiceTypes(),
    fetcher<ServiceRequestLookupOption[]>(CONTENT_API_ENDPOINTS.serviceRequestTargets),
  ]);

  return {
    serviceTypes: serviceTypes.map(({ id, title }) => ({ id, title })),
    targetGroups: groupsResponse?.success ? (groupsResponse.data ?? []) : [],
  };
}
