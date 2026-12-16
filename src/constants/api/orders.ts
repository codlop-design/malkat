import { VERSION } from "./version";

export const ORDER_API_ENDPOINTS = {
  orders: `${VERSION}/orders`,
  freeOrder: `${VERSION}/orders/free`,
} as const;
