export { VERSION } from "./version";
export { AUTH_API_ENDPOINTS } from "./auth";
export { CONTENT_API_ENDPOINTS } from "./content";
export { ORDER_API_ENDPOINTS } from "./orders";
export { PRODUCT_API_ENDPOINTS, CATALOG_API_ENDPOINTS } from "./products";
export { REGISTER_INTEREST_API_ENDPOINTS } from "./registerInterest";
export { TEACHER_API_ENDPOINTS } from "./teacher";
export { ORGANIZATION_API_ENDPOINTS } from "./organization";
export const FRONTEND_API_ENDPOINTS = {
  authDebug: "/api/debug/auth",
} as const;
