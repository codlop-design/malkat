import type { AuthUser, UserRole } from "./types";

export const ROLE_LABELS: Record<UserRole, string> = {
  student: "طالب",
  instructor: "معلم",
  organization: "جهة",
};

/** Missing role is kept unknown; it must never grant role-specific access. */
export function getUserRole(user: AuthUser | null): UserRole | null {
  const role = user?.user_type;
  return role === "student" || role === "instructor" || role === "organization"
    ? role
    : null;
}

export function getRoleHomePath(role: UserRole | null): string {
  if (role === "instructor") return "/teacher";
  if (role === "organization") return "/organization/dashboard";
  return "/";
}
