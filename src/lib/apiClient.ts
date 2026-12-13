import axios, {
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

type CsrfRequestConfig = InternalAxiosRequestConfig & {
  __csrfRetried?: boolean;
};

type EnsureCsrfOptions = {
  force?: boolean;
};

let csrfCookieRequest: Promise<void> | null = null;

const configuredAuthApiBase = process.env.NEXT_PUBLIC_AUTH_API_URL;
const authApiBase =
  configuredAuthApiBase?.startsWith("/") === true &&
  !configuredAuthApiBase.startsWith("//")
    ? configuredAuthApiBase
    : "/auth-api";

function hasXsrfCookie(): boolean {
  return (
    typeof document !== "undefined" &&
    document.cookie
      .split(";")
      .some((cookie) => cookie.trim().startsWith("XSRF-TOKEN="))
  );
}

function isUnsafeMethod(method?: string): boolean {
  return ["post", "put", "patch", "delete"].includes(
    method?.toLowerCase() ?? "",
  );
}

export const apiClient = axios.create({
  // Keep browser API calls same-origin so cookies and XSRF headers always pass
  // through the Next proxy rather than going directly to the Laravel host.
  baseURL: authApiBase,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
    "Accept-Language": "ar",
  },
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
});

export async function ensureCsrfCookie(
  { force = false }: EnsureCsrfOptions = {},
): Promise<void> {
  if (typeof document === "undefined") {
    throw new Error("CSRF cookie can only be initialized in the browser");
  }

  // Reuse the token for normal mutations. Reissuing it on every click can
  // replace the Laravel session cookie while an authenticated session is live.
  if (!force && hasXsrfCookie()) {
    return;
  }

  if (csrfCookieRequest) {
    await csrfCookieRequest;
    if (hasXsrfCookie()) {
      return;
    }
  }

  const request = (async () => {
    const response = await fetch("/sanctum/csrf-cookie", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
    });

    if (!response.ok) {
      throw new Error(`CSRF cookie request failed (${response.status})`);
    }

    if (!hasXsrfCookie()) {
      throw new Error("CSRF cookie was not set by the server");
    }
  })();

  csrfCookieRequest = request;
  try {
    await request;
  } finally {
    if (csrfCookieRequest === request) {
      csrfCookieRequest = null;
    }
  }
}

async function retryWithFreshCsrf(
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> {
  const retryConfig = config as CsrfRequestConfig;

  if (!isUnsafeMethod(retryConfig.method) || retryConfig.__csrfRetried) {
    throw new Error("CSRF retry already used or request method is safe");
  }

  retryConfig.__csrfRetried = true;
  await ensureCsrfCookie({ force: true });

  return apiClient.request(retryConfig);
}

apiClient.interceptors.response.use(
  async (response) => {
    if (response.status !== 419) {
      return response;
    }

    return retryWithFreshCsrf(response.config);
  },
  async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 419) {
      const config = error.config;
      if (config) {
        return retryWithFreshCsrf(config);
      }
    }

    return Promise.reject(error);
  },
);
