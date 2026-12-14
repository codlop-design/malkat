import { CONTENT_API_ENDPOINTS } from "@/src/constants/api";
import { fetcher } from "@/src/lib/fetch";
import type { ContactPageData } from "@/src/features/contact/types";

export async function getContactPageContent(): Promise<ContactPageData | null> {
  const response = await fetcher<ContactPageData>(CONTENT_API_ENDPOINTS.contact);

  if (!response?.success) {
    return null;
  }

  return response.data;
}
