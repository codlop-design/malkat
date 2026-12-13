import { parseAuthUser, USER_PATH } from "@/src/features/auth/parseUser";
import type { AuthUser } from "@/src/features/auth/types";
import { apiClient } from "@/src/lib/apiClient";

export async function clearSessionCookie(): Promise<void> {
  await fetch("/api/auth/session", {
    method: "DELETE",
    credentials: "same-origin",
  }).catch(() => undefined);
}

/** Browser — GET profile (withCredentials). */
export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const { data, status } = await apiClient.get<unknown>(USER_PATH, {
      validateStatus: () => true,
    });

    if (status === 401 || status === 419) {
      return null;
    }

    const user = status < 400 ? parseAuthUser(data) : null;

    return user;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  await apiClient.post("/auth/logout");
}
