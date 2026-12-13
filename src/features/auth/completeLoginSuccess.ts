import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { toast } from "sonner";

import type { AuthUser } from "@/src/features/auth/types";
import { getPostLoginPath } from "@/src/features/auth/routes";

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
  requestedPath?: string | null,
): Promise<boolean> {
  if (!result.success) {
    auth.endAuthTransition();
    return false;
  }

  let user = result.user ?? null;

  if (user) {
    auth.setUser(user);
  } else {
    user = await auth.refreshUser();
  }

  toast.success(result.message);
  router.replace(getPostLoginPath(user?.user_type, requestedPath));
  auth.endAuthTransition();
  router.refresh();

  return true;
}
