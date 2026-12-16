import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "@/src/features/auth/constants";
import { getServerUser } from "@/src/features/auth/session.server";
import { USER_PATH } from "@/src/features/auth/parseUser";

export async function GET() {
  const cookieStore = await cookies();
  const user = await getServerUser();

  return NextResponse.json({
    endpoint: USER_PATH,
    apiBase: process.env.NEXT_PUBLIC_API_URL ?? null,
    hasToken: cookieStore.getAll().some((c) => c.name === SESSION_COOKIE_NAME),
    serverUser: user?.name ?? null,
  });
}
