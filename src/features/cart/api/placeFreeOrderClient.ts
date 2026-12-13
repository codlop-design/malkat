import axios from "axios";

import { apiClient } from "@/src/lib/apiClient";
import { toOrderType } from "@/src/features/cart/lib/mapOrderType";
import type {
  AddToCartPayload,
  PlaceOrderResult,
} from "@/src/features/cart/types/cart-types";

type FreeOrderApiResponse = {
  success: boolean;
  message: string;
};

function getOrderErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return fallback;
}

export async function placeFreeOrder(
  item: AddToCartPayload,
): Promise<PlaceOrderResult> {
  const payload = {
    items: [
      {
        type: toOrderType(item.category),
        slug: item.slug,
      },
    ],
  };

  try {
    const endpoint = new URL("/api/orders/free", window.location.origin).toString();
    const { data, status } = await apiClient.post<FreeOrderApiResponse>(
      endpoint,
      payload,
    );

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: data.message ?? "تعذر الاشتراك في المنتج المجاني",
      };
    }

    return {
      success: true,
      message: data.message ?? "تم الاشتراك بنجاح",
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Free course enrollment request failed", {
        status: error.response?.status,
        endpoint: error.config?.url,
        responseMessage: error.response?.data?.message,
      });
    }

    return {
      success: false,
      message: getOrderErrorMessage(
        error,
        "تعذر الاشتراك في المنتج المجاني، حاول مرة أخرى",
      ),
    };
  }
}
