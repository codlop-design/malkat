import { PRODUCT_API_ENDPOINTS } from "@/src/constants/api";
import { apiClient } from "@/src/lib/apiClient";
import { mapCatalogItems } from "@/src/features/products/mapCatalogItems";
import type { CatalogSectionKey } from "@/src/features/products/types";
import type { CatalogApiItem } from "@/src/features/products/types/catalogApi";
import type { CatalogListItem } from "@/src/features/products/data/catalogRegistry";

type FavouritesApiResponse = {
  success?: boolean;
  message?: string;
  data?:
    | CatalogApiItem[]
    | {
        favourites_count?: number;
        items?: CatalogApiItem[];
      };
};



export async function getFavourites(
  category: CatalogSectionKey,
): Promise<CatalogListItem[]> {
  const endpoint = PRODUCT_API_ENDPOINTS.favouriteList[category];
  const { data, status } = await apiClient.get<FavouritesApiResponse>(endpoint, {
    validateStatus: () => true,
  });

  if (status >= 400 || data?.success === false) {
    return [];
  }

  const payload = data?.data;
  const items = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object" && Array.isArray(payload.items)
      ? payload.items
      : [];
  return mapCatalogItems(category, items);
}

