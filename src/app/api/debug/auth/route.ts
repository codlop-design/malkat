import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "@/src/features/auth/constants";
import { getServerUser } from "@/src/features/auth/session.server";
import { USER_PATH } from "@/src/features/auth/parseUser";
import { getRequestSiteUrl } from "@/src/lib/requestSiteUrl";
import {
  buildServerApiHeaders,
  readRequestCookieHeader,
} from "@/src/lib/serverApiHeaders";

export async function GET() {
  const cookieStore = await cookies();
  const all = cookieStore.getAll();
  const siteUrl = await getRequestSiteUrl();

  const user = await getServerUser();

  // Temporary diagnostics: why does the server-side session fetch fail?
  let upstream: Record<string, unknown> = {};
  try {
    const cookieHeader = await readRequestCookieHeader();
    const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
    const res = await fetch(`${base}${USER_PATH}`, {
      headers: buildServerApiHeaders(cookieHeader, siteUrl),
      cache: "no-store",
    });
    const text = await res.text();
    upstream = {
      status: res.status,
      bodyStart: text.slice(0, 300),
      sentXsrf: /XSRF-TOKEN=/.test(cookieHeader),
    };
  } catch (error) {
    upstream = { error: String(error) };
  }

  return NextResponse.json({
    upstream,
    endpoint: USER_PATH,
    apiBase: process.env.NEXT_PUBLIC_API_URL ?? null,
    siteUrl,
    cookieNames: all.map((c) => c.name),
    hasMalkatSession: all.some((c) => c.name === SESSION_COOKIE_NAME),
    serverUser: user?.name ?? null,
    serverUserId: user?.id ?? null,
    hint: "Copy this JSON + console logs filtered by [AUTH]",
  });
}
