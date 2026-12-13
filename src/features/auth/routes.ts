import type { UserType } from "@/src/features/auth/types";

/** Shared pages require authentication but are available to every account role. */
export const SHARED_PROTECTED_PATHS = ["/profile"] as const;

/** Role areas reserved for the student, instructor, and organization flows. */
export const ROLE_PROTECTED_PATHS: Record<UserType, readonly string[]> = {
  student: ["/student"],
  instructor: ["/instructor"],
  organization: ["/organization"],
};

const STUDENT_LEARNING_PATH_PATTERN =
  /^\/products\/courses\/[^/]+\/lessons\/\d+\/(description|quiz)$/;

export const PROTECTED_PATHS = [
  ...SHARED_PROTECTED_PATHS,
  ...Object.values(ROLE_PROTECTED_PATHS).flat(),
] as const;

/** Until their flows are implemented, instructor and organization users land on the public home page. */
export const ROLE_HOME_PATHS: Record<UserType, string> = {
  student: "/student/programs",
  instructor: "/",
  organization: "/",
};

export const AUTH_GUEST_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
] as const;

function pathMatches(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function getRoleHomePath(userType?: UserType | null): string {
  return userType ? ROLE_HOME_PATHS[userType] : "/";
}

export function getRequiredRole(pathname: string): UserType | null {
  if (STUDENT_LEARNING_PATH_PATTERN.test(pathname)) {
    return "student";
  }

  for (const [userType, paths] of Object.entries(ROLE_PROTECTED_PATHS) as [
    UserType,
    readonly string[],
  ][]) {
    if (paths.some((path) => pathMatches(pathname, path))) {
      return userType;
    }
  }

  return null;
}

export function isProtectedPath(pathname: string): boolean {
  return (
    PROTECTED_PATHS.some((path) => pathMatches(pathname, path)) ||
    STUDENT_LEARNING_PATH_PATTERN.test(pathname)
  );
}

export function isAuthGuestPath(pathname: string): boolean {
  return AUTH_GUEST_PATHS.some((path) => pathMatches(pathname, path));
}

export function isAuthRoute(pathname: string): boolean {
  return isProtectedPath(pathname) || isAuthGuestPath(pathname);
}

export function getPostLoginPath(
  userType: UserType | null | undefined,
  requestedPath?: string | null,
): string {
  if (
    requestedPath &&
    requestedPath.startsWith("/") &&
    !requestedPath.startsWith("//") &&
    !requestedPath.includes("\\")
  ) {
    const requiredRole = getRequiredRole(requestedPath.split(/[?#]/, 1)[0]);
    if (!requiredRole || requiredRole === userType) {
      return requestedPath;
    }
  }

  return getRoleHomePath(userType);
}
