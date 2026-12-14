import { PRODUCT_API_ENDPOINTS } from "@/src/constants/api";
import { mapProductBundleDetails } from "@/src/features/products/mapBundleProducts";
import type {
  ProductBundleDetails,
  ProductBundleDetailsApiItem,
} from "@/src/features/products/types/bundleProduct";
import { apiClient } from "@/src/lib/apiClient";

type BundleProductDetailsApiResponse = {
  success?: boolean;
  message?: string;
  data?: ProductBundleDetailsApiItem;
};

export async function getBundleProductDetailsClient(
  slug: string,
): Promise<ProductBundleDetails | null> {
  const { data, status } =
    await apiClient.get<BundleProductDetailsApiResponse>(
      PRODUCT_API_ENDPOINTS.bundleProductDetails(slug),
      { validateStatus: () => true },
    );

  if (status >= 400 || !data?.success || !data.data) {
    return null;
  }

  return mapProductBundleDetails(data.data);
}
