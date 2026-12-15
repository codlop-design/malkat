"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getRoleHomePath } from "@/src/features/auth/roles";

export default function RedirectIfAuthenticated() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  useEffect(() => {
    if (user) {
      router.replace(user.user_type === "organization" ? getRoleHomePath("organization") : "/profile");
      return;
    }

    let cancelled = false;

    void refreshUser().then((current) => {
      if (!cancelled && current) {
        router.replace(current.user_type === "organization" ? getRoleHomePath("organization") : "/profile");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [user, refreshUser, router]);

  return null;
}
