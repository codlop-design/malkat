import { REGISTER_INTEREST_API_ENDPOINTS } from "@/src/constants/api";
import { fetcher } from "@/src/lib/fetch";
import type { LookupOption } from "@/src/features/register-interest/types";

export async function getOrganizationTypes(): Promise<LookupOption[]> {
  const response = await fetcher<LookupOption[]>(REGISTER_INTEREST_API_ENDPOINTS.organizationTypes);

  if (!response?.success) {
    return [];
  }

  return response.data;
}
