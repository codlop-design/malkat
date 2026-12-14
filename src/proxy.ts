import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function proxy(_request: NextRequest) {
  // Let the auth layout validate the session with Laravel. A stale cookie alone
  // must not redirect a guest away from the login and registration pages.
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
