import { NextRequest, NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "@/src/features/auth/constants";
import { buildServerApiHeaders } from "@/src/lib/serverApiHeaders";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

function readCookie(cookieHeader: string, name: string): string | null {
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return cookie ? cookie.slice(name.length + 1) : null;
}

function decodeCookieValue(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function errorResponse(message: string, status: number): NextResponse {
  return NextResponse.json({ success: false, message }, { status });
}

export async function POST(request: NextRequest) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const sessionCookie = readCookie(cookieHeader, SESSION_COOKIE_NAME);

  if (!sessionCookie) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[FREE_ORDER_PROXY_AUTH] Missing session cookie", {
        hasXsrfCookie: Boolean(readCookie(cookieHeader, "XSRF-TOKEN")),
      });
    }
    return errorResponse("يرجى تسجيل الدخول أولاً", 401);
  }

  const xsrfCookie = readCookie(cookieHeader, "XSRF-TOKEN");
  const xsrfHeader = request.headers.get("x-xsrf-token");

  if (
    !xsrfCookie ||
    !xsrfHeader ||
    decodeCookieValue(xsrfCookie) !== xsrfHeader
  ) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[FREE_ORDER_PROXY_AUTH] CSRF check failed", {
        hasSessionCookie: true,
        hasXsrfCookie: Boolean(xsrfCookie),
        hasXsrfHeader: Boolean(xsrfHeader),
      });
    }
    return errorResponse("تعذر التحقق من الطلب، حدّث الصفحة وحاول مرة أخرى", 419);
  }

  const requestOrigin = request.headers.get("origin");
  const siteUrl = request.nextUrl.origin;

  if (requestOrigin && requestOrigin !== siteUrl) {
    return errorResponse("الطلب غير مسموح به", 403);
  }

  if (!API_URL) {
    return errorResponse("تعذر الاتصال بالخادم حاليًا", 503);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse("بيانات الطلب غير صالحة", 400);
  }

  try {
    const apiResponse = await fetch(`${API_URL}/orders/free`, {
      method: "POST",
      headers: buildServerApiHeaders(cookieHeader, siteUrl),
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (
      process.env.NODE_ENV !== "production" &&
      (apiResponse.status === 401 || apiResponse.status === 419)
    ) {
      console.warn("[FREE_ORDER_PROXY_AUTH] Backend rejected enrollment", {
        endpoint: "/orders/free",
        status: apiResponse.status,
        hasSessionCookie: true,
        hasXsrfCookie: true,
        hasXsrfHeader: true,
      });
    }

    const body = await apiResponse.text();
    const response = new NextResponse(
      body || null,
      {
        status: apiResponse.status,
        headers: {
          "Content-Type":
            apiResponse.headers.get("content-type") ?? "application/json",
          "Cache-Control": "no-store",
        },
      },
    );

    // Do not let an error response from the backend expire the browser's
    // session cookie. Successful session rotations are still forwarded.
    if (apiResponse.ok) {
      for (const cookie of apiResponse.headers.getSetCookie()) {
        response.headers.append("Set-Cookie", cookie);
      }
    }

    return response;
  } catch {
    return errorResponse("تعذر إتمام الاشتراك، حاول مرة أخرى", 502);
  }
}
