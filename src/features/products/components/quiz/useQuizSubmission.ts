"use client";

import { toast } from "sonner";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getUserRole } from "@/src/features/auth/roles";

export function useQuizSubmission() {
  const { user, isAuthReady, isAuthenticated } = useAuth();
  const role = getUserRole(user);
  const isPreview = role === "organization" || role === "instructor";

  function allowSubmission() {
    if (isAuthReady && isAuthenticated && role === "student") return true;
    toast.error("الطالب فقط يمكنه إرسال الامتحان");
    return false;
  }

  return { isPreview, allowSubmission, role };
}
