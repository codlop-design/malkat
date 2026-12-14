import { AUTH_API_ENDPOINTS } from "@/src/constants/api";
import axios from "axios";

import { emitAuthUnauthorized } from "@/src/lib/authUnauthorized";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  // Keep the XSRF header enabled when deployments use a cross-origin API URL.
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
    "Accept-Language": "ar",
  },
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
});

apiClient.interceptors.request.use((config) => {
  if (typeof document === "undefined") {
    return config;
  }

  const xsrfCookie = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)?.[1];
  if (xsrfCookie) {
    config.headers.set("X-XSRF-TOKEN", decodeURIComponent(xsrfCookie));
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      emitAuthUnauthorized();
    }
    return Promise.reject(error);
  },
);

function readXsrfToken(): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  if (!match?.[1]) {
    return null;
  }

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export async function ensureCsrfCookie(): Promise<string> {
  await apiClient.get(AUTH_API_ENDPOINTS.csrfCookie, { withCredentials: true });

  const token = readXsrfToken();
  if (!token) {
    throw new Error(
      "لم يصل ملف CSRF من الخادم. تحقق من إعدادات الكوكيز وعنوان API.",
    );
  }

  return token;
}
