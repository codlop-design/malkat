import "server-only";

import { PRODUCT_API_ENDPOINTS } from "@/src/constants/api";
import { CATALOG_REVALIDATE_SECONDS } from "@/src/features/products/api/catalogList.types";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";
import type { CatalogProduct } from "@/src/features/products/data/catalogAccess";
import { mapCatalogItems } from "@/src/features/products/mapCatalogItems";
import type { CatalogSectionKey } from "@/src/features/products/types";
import type { CatalogApiItem } from "@/src/features/products/types/catalogApi";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type SimilarProductsApiResponse = {
  success: boolean;
  message: string;
  data: CatalogApiItem[];
};

export async function getSimilarProducts(
  category: CatalogSectionKey,
  slug: string,
): Promise<CatalogProduct[]> {
  try {
    const fetchOptions = await getServerApiFetchOptions(CATALOG_REVALIDATE_SECONDS);

    const response = await fetch(
      `${API_URL}${PRODUCT_API_ENDPOINTS.similarProducts(category, slug)}`,
      fetchOptions,
    );

    if (!response.ok) {
      return [];
    }

    const json = (await response.json()) as SimilarProductsApiResponse;

    if (!json.success) {
      return [];
    }

    return mapCatalogItems(category, json.data).map((data) => ({
      category,
      data,
    })) as CatalogProduct[];
  } catch {
    return [];
  }
}
