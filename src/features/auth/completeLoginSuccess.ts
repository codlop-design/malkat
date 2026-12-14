import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { toast } from "sonner";

import { getRoleHomePath, getUserRole } from "@/src/features/auth/roles";
import type { AuthUser } from "@/src/features/auth/types";

type LoginSuccessPayload = {
  success: boolean;
  message: string;
  user?: AuthUser | null;
};

type AuthLoginActions = {
  setUser: (user: AuthUser | null) => void;
  refreshUser: () => Promise<AuthUser | null>;
  endAuthTransition: () => void;
};

export async function completeLoginSuccess(
  auth: AuthLoginActions,
  router: AppRouterInstance,
  result: LoginSuccessPayload,
): Promise<boolean> {
  if (!result.success) {
    auth.endAuthTransition();
    return false;
  }

  const resolvedUser = result.user ?? (await auth.refreshUser());
  if (result.user) {
    auth.setUser(result.user);
  }

  toast.success(result.message);
  router.replace(getRoleHomePath(getUserRole(resolvedUser)));
  auth.endAuthTransition();
  router.refresh();

  return true;
}
