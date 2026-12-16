import { NextResponse } from "next/server";

/**
 * Pass-through. A session cookie also exists for guests (Laravel creates one
 * on the first request), so its presence must not be treated as "logged in".
 * Redirecting authenticated users away from guest pages is done in
 * `app/(auth)/layout.tsx` via `getServerUser()`.
 */
export function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: [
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
  ],
};
