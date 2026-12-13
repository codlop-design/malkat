import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import {
  SESSION_COOKIE_NAME,
  XSRF_COOKIE_NAME,
} from "@/src/features/auth/constants";
import { USER_PATH } from "@/src/features/auth/parseUser";
import { shouldForwardSetCookie } from "@/src/lib/cookieForwarding";
import type { UserType } from "@/src/features/auth/types";
import {
  getRequiredRole,
  getRoleHomePath,
  isAuthGuestPath,
  isProtectedPath,
} from "@/src/features/auth/routes";

const USER_TYPES = new Set<UserType>(["student", "instructor", "organization"]);
const PROTECTED_COOKIE_NAMES = [SESSION_COOKIE_NAME, XSRF_COOKIE_NAME] as const;

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

function getApiDestination(request: NextRequest): URL | null {
  const proxyTarget =
    process.env.API_PROXY_TARGET ?? "https://malkat-dashboard.codlop.sa";
  const base = proxyTarget.replace(/\/+$/, "");
  const { pathname, search } = request.nextUrl;

  let backendPath: string;
  if (pathname === "/sanctum" || pathname.startsWith("/sanctum/")) {
    backendPath = pathname;
  } else if (pathname === "/auth-api" || pathname.startsWith("/auth-api/")) {
    const apiPath = pathname.slice("/auth-api".length).replace(/^\//, "");
    backendPath = apiPath ? `/api/${apiPath}` : "/api";
  } else {
    return null;
  }

  return new URL(`${base}${backendPath}${search}`);
}

function isLogoutRequest(request: NextRequest): boolean {
  return (
    request.method === "POST" &&
    /^\/auth-api\/(?:v2\/)?auth\/logout\/?$/.test(request.nextUrl.pathname)
  );
}

async function proxyApiRequest(request: NextRequest): Promise<NextResponse> {
  const destination = getApiDestination(request);
  if (!destination) {
    return NextResponse.json(
      { success: false, message: "مسار API غير صالح" },
      { status: 400 },
    );
  }

  const requestHeaders = new Headers(request.headers);
  for (const header of HOP_BY_HOP_HEADERS) {
    requestHeaders.delete(header);
  }
  requestHeaders.delete("host");
  requestHeaders.delete("accept-encoding");

  const init: RequestInit & { duplex?: "half" } = {
    method: request.method,
    headers: requestHeaders,
    cache: "no-store",
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD" && request.body) {
    init.body = request.body;
    init.duplex = "half";
  }

  try {
    const backendResponse = await fetch(destination, init);
    const responseHeaders = new Headers();

    backendResponse.headers.forEach((value, name) => {
      if (name.toLowerCase() === "set-cookie" || HOP_BY_HOP_HEADERS.has(name.toLowerCase())) {
        return;
      }
      responseHeaders.append(name, value);
    });

    responseHeaders.set("Cache-Control", "no-store");

    const allowCookieDeletion = isLogoutRequest(request);
    const authRejected =
      backendResponse.status === 401 || backendResponse.status === 419;
    for (const setCookie of backendResponse.headers.getSetCookie()) {
      if (
        shouldForwardSetCookie(setCookie, {
          protectedCookieNames: PROTECTED_COOKIE_NAMES,
          allowProtectedCookieDeletion: allowCookieDeletion,
          authRejected,
        })
      ) {
        responseHeaders.append("Set-Cookie", setCookie);
      }
    }

    if (
      process.env.NODE_ENV !== "production" &&
      (backendResponse.status === 401 || backendResponse.status === 419)
    ) {
      console.warn("[API_PROXY_AUTH] Backend rejected request", {
        endpoint: request.nextUrl.pathname,
        method: request.method,
        status: backendResponse.status,
        hasSessionCookie: request.cookies.has(SESSION_COOKIE_NAME),
        hasXsrfCookie: request.cookies.has(XSRF_COOKIE_NAME),
        hasXsrfHeader: request.headers.has("x-xsrf-token"),
      });
    }

    const body =
      backendResponse.status === 204 || backendResponse.status === 304
        ? null
        : backendResponse.body;

    return new NextResponse(body, {
      status: backendResponse.status,
      statusText: backendResponse.statusText,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "تعذر الاتصال بالخادم حاليًا" },
      { status: 502 },
    );
  }
}

type AuthLookup =
  | { status: "authenticated"; userType: UserType | null }
  | { status: "unauthenticated" }
  | { status: "unavailable" };

async function getSessionUserType(request: NextRequest): Promise<AuthLookup> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  const cookieHeader = request.headers.get("cookie");

  if (!apiBase || !cookieHeader) {
    return { status: "unauthenticated" };
  }

  const xsrfCookie = cookieHeader.match(
    new RegExp(`(?:^|;\\s*)${XSRF_COOKIE_NAME}=([^;]*)`),
  )?.[1];
  let xsrfHeader: string | undefined;
  if (xsrfCookie) {
    try {
      xsrfHeader = decodeURIComponent(xsrfCookie);
    } catch {
      xsrfHeader = xsrfCookie;
    }
  }

  try {
    const response = await fetch(`${apiBase}${USER_PATH}`, {
      headers: {
        Accept: "application/json",
        "Accept-Language": "ar",
        Cookie: cookieHeader,
        Origin: request.nextUrl.origin,
        Referer: request.url,
        "X-Requested-With": "XMLHttpRequest",
        ...(xsrfHeader ? { "X-XSRF-TOKEN": xsrfHeader } : {}),
      },
      cache: "no-store",
    });

    if (response.status === 401 || response.status === 419) {
      return { status: "unauthenticated" };
    }

    if (!response.ok) {
      return { status: "unavailable" };
    }

    const payload = (await response.json()) as {
      success?: boolean;
      data?: { user_type?: unknown };
    };

    if (payload.success !== true) {
      return { status: "unauthenticated" };
    }

    const userType = payload.data?.user_type;

    return {
      status: "authenticated",
      userType:
        typeof userType === "string" && USER_TYPES.has(userType as UserType)
          ? (userType as UserType)
          : null,
    };
  } catch {
    return { status: "unavailable" };
  }
}

function serviceUnavailable(): NextResponse {
  return NextResponse.json(
    { message: "تعذر التحقق من جلسة الدخول حاليًا، حاول مرة أخرى." },
    { status: 503 },
  );
}

function redirectToLogin(request: NextRequest): NextResponse {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set(
    "next",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );

  return NextResponse.redirect(loginUrl);
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (
    pathname === "/auth-api" ||
    pathname.startsWith("/auth-api/") ||
    pathname === "/sanctum" ||
    pathname.startsWith("/sanctum/")
  ) {
    return proxyApiRequest(request);
  }

  const hasSession = request.cookies.get(SESSION_COOKIE_NAME)?.value.length;

  if (isProtectedPath(pathname)) {
    if (!hasSession) {
      return redirectToLogin(request);
    }

    const auth = await getSessionUserType(request);

    if (auth.status === "unauthenticated") {
      return redirectToLogin(request);
    }

    if (auth.status === "unavailable") {
      return serviceUnavailable();
    }

    const requiredRole = getRequiredRole(pathname);
    if (requiredRole && auth.userType !== requiredRole) {
      return NextResponse.redirect(
        new URL(getRoleHomePath(auth.userType), request.url),
      );
    }

    return NextResponse.next();
  }

  if (isAuthGuestPath(pathname) && hasSession) {
    const auth = await getSessionUserType(request);

    if (auth.status === "authenticated") {
      return NextResponse.redirect(
        new URL(getRoleHomePath(auth.userType), request.url),
      );
    }

    if (auth.status === "unauthenticated") {
      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/auth-api/:path*",
    "/sanctum/:path*",
    "/login",
    "/login/:path*",
    "/register",
    "/register/:path*",
    "/forgot-password",
    "/forgot-password/:path*",
    "/reset-password",
    "/reset-password/:path*",
    "/profile",
    "/profile/:path*",
    "/student",
    "/student/:path*",
    "/instructor",
    "/instructor/:path*",
    "/organization",
    "/organization/:path*",
    "/products/courses/:slug/lessons/:lessonId/description",
    "/products/courses/:slug/lessons/:lessonId/quiz",
  ],
};
