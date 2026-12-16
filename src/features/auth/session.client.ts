import { AUTH_API_ENDPOINTS } from "@/src/constants/api";
import { parseAuthUser, USER_PATH } from "@/src/features/auth/parseUser";
import type { AuthUser } from "@/src/features/auth/types";
import { clearClientToken } from "@/src/features/auth/token";
import { apiClient } from "@/src/lib/apiClient";

/** Browser — GET profile (withCredentials). */
export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const { data, status } = await apiClient.get<unknown>(USER_PATH, {
      validateStatus: () => true,
    });

    const user = status < 400 ? parseAuthUser(data) : null;

    return user;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  try {
    await apiClient.post(AUTH_API_ENDPOINTS.logout);
  } finally {
    clearClientToken();
  }
}
