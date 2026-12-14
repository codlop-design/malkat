import { CONTENT_API_ENDPOINTS } from "@/src/constants/api";
import { fetcher } from "@/src/lib/fetch";
import type { ContactType } from "@/src/features/contact/types";

export async function getContactTypes(): Promise<ContactType[]> {
  const response = await fetcher<ContactType[]>(CONTENT_API_ENDPOINTS.contactTypes);

  if (!response?.success) {
    return [];
  }

  return response.data;
}
