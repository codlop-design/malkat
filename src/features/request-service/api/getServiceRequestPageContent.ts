import { CONTENT_API_ENDPOINTS } from "@/src/constants/api";
import { fetcher } from "@/src/lib/fetch";
import type {
  ServiceRequestPageApiData,
  ServiceRequestPageContent,
  ServiceRequestSection,
} from "@/src/features/request-service/types";

const EMPTY_SECTION: ServiceRequestSection = {
  title: "",
  content: "",
  items: [],
};

function pickSection(
  sections: ServiceRequestSection[] | undefined,
): ServiceRequestSection {
  return sections?.[0] ?? EMPTY_SECTION;
}

export async function getServiceRequestPageContent(): Promise<ServiceRequestPageContent | null> {
  const response = await fetcher<ServiceRequestPageApiData>(
    CONTENT_API_ENDPOINTS.serviceRequestPage,
  );

  if (!response?.success) {
    return null;
  }

  const { start, whyUs, services } = response.data;

  return {
    start: pickSection(start),
    whyUs: pickSection(whyUs),
    services: pickSection(services),
  };
}
