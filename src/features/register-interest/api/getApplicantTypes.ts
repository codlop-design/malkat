import { REGISTER_INTEREST_API_ENDPOINTS } from "@/src/constants/api";
import { fetcher } from "@/src/lib/fetch";
import type { ApplicantType } from "@/src/features/register-interest/types";

export async function getApplicantTypes(): Promise<ApplicantType[]> {
  const response = await fetcher<ApplicantType[]>(REGISTER_INTEREST_API_ENDPOINTS.applicantTypes);

  if (!response?.success) {
    return [];
  }

  return response.data;
}
