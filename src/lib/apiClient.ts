import axios from "axios";

import { emitAuthUnauthorized } from "@/src/lib/authUnauthorized";

export const apiClient = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_AUTH_API_URL ?? process.env.NEXT_PUBLIC_API_URL,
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

function resolveCsrfBaseUrl(): string {
  const authBase = process.env.NEXT_PUBLIC_AUTH_API_URL;
  if (authBase?.startsWith("/")) {
    return "";
  }

  const rawBase = authBase ?? process.env.NEXT_PUBLIC_API_URL ?? "";
  return rawBase.replace(/\/api(?:\/v\d+)?\/?$/, "");
}

export async function ensureCsrfCookie(): Promise<void> {
  await apiClient.get("/sanctum/csrf-cookie", {
    baseURL: resolveCsrfBaseUrl(),
  });
}
