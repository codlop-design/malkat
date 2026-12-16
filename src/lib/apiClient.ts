import axios from "axios";

import { emitAuthUnauthorized } from "@/src/lib/authUnauthorized";

export const apiClient = axios.create({
  // In the browser always go through the same-origin rewrite (/auth-api ->
  // API /api, see next.config.ts). Talking to the API domain directly makes the
  // browser also send stale cookies stored for that domain, so the API picks the
  // wrong session and answers 419 / 401. Same-origin never receives them.
  baseURL:
    typeof window !== "undefined"
      ? "/auth-api"
      : (process.env.NEXT_PUBLIC_AUTH_API_URL ?? process.env.NEXT_PUBLIC_API_URL),
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
    "Accept-Language": "ar",
  },
  // The API lives on a sibling subdomain (cookie domain .codlop.sa). axios only
  // attaches the XSRF header to cross-origin requests when this is true.
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 || status === 419) {
      emitAuthUnauthorized(error.config?.url);
    }
    return Promise.reject(error);
  },
);

export async function ensureCsrfCookie(): Promise<void> {
  await apiClient.get("/sanctum/csrf-cookie");
}
