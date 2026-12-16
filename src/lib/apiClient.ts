import axios from "axios";

import { readClientToken } from "@/src/features/auth/token";
import { emitAuthUnauthorized } from "@/src/lib/authUnauthorized";

export const apiClient = axios.create({
  // In the browser always go through the same-origin rewrite (/auth-api -> API /api,
  // see next.config.ts). Authentication is token based (Authorization: Bearer),
  // no API cookies are used.
  baseURL:
    typeof window !== "undefined"
      ? "/auth-api"
      : (process.env.NEXT_PUBLIC_AUTH_API_URL ?? process.env.NEXT_PUBLIC_API_URL),
  withCredentials: false,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
    "Accept-Language": "ar",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = readClientToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      emitAuthUnauthorized(error.config?.url);
    }
    return Promise.reject(error);
  },
);

/** Kept for existing call sites: token auth needs no CSRF cookie. */
export async function ensureCsrfCookie(): Promise<void> {}
