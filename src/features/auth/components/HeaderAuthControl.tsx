"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { UserRound } from "lucide-react";
import Link from "next/link";

import AuthControlSkeleton from "@/src/features/auth/components/AuthControlSkeleton";
import type { AuthUser } from "@/src/features/auth/types";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { cn } from "@/src/lib/utils";

type HeaderAuthControlProps = {
  serverUser: AuthUser | null;
  className?: string;
  loginClassName?: string;
  loginLabel?: string;
  loginStartIcon?: ReactNode;
  loginEndIcon?: ReactNode;
  animateAttention?: boolean;
  profileClassName?: string;
  onNavigate?: () => void;
  showName?: boolean;
  nameClassName?: string;
};

export default function HeaderAuthControl({
  serverUser,
  className,
  loginClassName,
  loginLabel = "تسجيل الدخول",
  loginStartIcon,
  loginEndIcon,
  animateAttention = false,
  profileClassName,
  onNavigate,
  showName = true,
  nameClassName,
}: HeaderAuthControlProps) {
  const shouldReduceMotion = useReducedMotion();
  const { user: authUser, isAuthReady, isAuthTransitioning } = useAuth();
  const showLoader = isAuthTransitioning || !isAuthReady;
  const user = isAuthReady ? (authUser ?? serverUser) : null;

  if (showLoader) {
    return <AuthControlSkeleton className={className} />;
  }

  if (user) {
    return (
      <Link
        href="/profile"
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-2 rounded-full transition-opacity hover:opacity-90",
          profileClassName,
          className,
        )}
        aria-label={`حساب ${user.name}`}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E8F6F4] text-primary ring-1 ring-primary/15">
          <UserRound className="size-5" strokeWidth={1.75} aria-hidden />
        </span>
        {showName ? (
          <span
            className={cn(
              "max-w-[140px] truncate text-sm font-medium text-[#454545]",
              nameClassName ?? "hidden sm:inline",
            )}
          >
            {user.name}
          </span>
        ) : null}
      </Link>
    );
  }

  const loginLink = (
    <Link
      href="/login"
      onClick={onNavigate}
      className={cn(
        "rounded-full bg-primary px-4 py-2.5 text-white transition-opacity hover:opacity-90",
        loginClassName,
        className,
      )}
    >
      {loginStartIcon}
      <span>{loginLabel}</span>
      {loginEndIcon}
    </Link>
  );

  if (animateAttention && !shouldReduceMotion) {
    return (
      <motion.div
        initial={{ x: 0, rotate: 0, scale: 1 }}
        animate={{
          x: [0, -2.5, 2.5, -1.5, 1.5, 0],
          rotate: [0, -0.5, 0.5, -0.25, 0.25, 0],
          scale: [1, 1.012, 1, 1.008, 1],
        }}
        transition={{
          duration: 0.85,
          delay: 0.4,
          repeat: Infinity,
          repeatDelay: 8,
          ease: [0.45, 0, 0.55, 1],
        }}
      >
        {loginLink}
      </motion.div>
    );
  }

  return loginLink;
}
