import type { CatalogSectionKey } from "@/src/features/products/types";

export const CATALOG_API_ENDPOINTS: Record<CatalogSectionKey, string> = {
  books: "/v2/books",
  courses: "/v2/courses",
  services: "/v2/services",
  activities: "/v2/activities",
  guides: "/v2/evidences",
};
