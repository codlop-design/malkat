import { CONTENT_API_ENDPOINTS } from "@/src/constants/api";
import { fetcher } from "@/src/lib/fetch";
import type {
  SiteSettings,
  SiteSettingsMeta,
} from "@/src/features/settings/types";

export async function getSettings(): Promise<SiteSettings | null> {
  const response = await fetcher<SiteSettings>(CONTENT_API_ENDPOINTS.settings);

  if (!response?.success) {
    return null;
  }

  return response.data;
}

export async function getSettingsMeta(): Promise<SiteSettingsMeta | null> {
  const response = await fetcher<{ meta?: SiteSettingsMeta }>(
    CONTENT_API_ENDPOINTS.settingsMeta,
  );

  if (!response?.success) {
    return null;
  }

  return response.data?.meta ?? null;
}
