"use client";

import {
  Award,
  BarChart3,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import BookLoader from "@/src/components/BookLoader";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
} from "@/src/components/ui/drawer";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import type { AuthUser } from "@/src/features/auth/types";
import { cn } from "@/src/lib/utils";

export const TEACHER_NAV_ITEMS = [
  { href: "/teacher", label: "الرئيسية", icon: LayoutDashboard, exact: true },
  { href: "/teacher/qualification", label: "مسار التأهيل", icon: Award },
  { href: "/teacher/students", label: "الطلاب", icon: Users },
  { href: "/teacher/corrections", label: "مراجعة التسليمات", icon: ClipboardCheck },
  { href: "/teacher/reports", label: "التقارير", icon: BarChart3 },
] as const;

export function TeacherNavigationContent({
  user,
  onNavigate,
}: {
  user: AuthUser;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    try {
      await logout();
      onNavigate?.();
      router.replace("/");
      router.refresh();
    } catch {
      toast.error("تعذر تسجيل الخروج، حاول مرة أخرى");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex h-full flex-col" dir="rtl">
      <div className="mb-4 border-b border-[#E8F1EF] pb-4 text-start">
        <span className="inline-flex rounded-full bg-[#E8F6F4] px-3 py-1 text-xs font-bold text-primary">
          لوحة المعلم
        </span>
        <Link
          href="/profile"
          onClick={onNavigate}
          className="mt-2 block font-bold text-[#171717] transition-colors hover:text-primary [overflow-wrap:anywhere]"
        >
          <bdi>{user.name}</bdi>
        </Link>
        <p className="text-xs text-[#6B7280] [overflow-wrap:anywhere]">
          <bdi dir="ltr">{user.email}</bdi>
        </p>
      </div>

      <nav aria-label="تنقل لوحة المعلم" className="flex flex-1 flex-col gap-1.5">
        {TEACHER_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            "exact" in item && item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-start text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                isActive
                  ? "bg-primary text-white shadow-[0_8px_20px_rgba(0,128,117,0.22)]"
                  : "text-[#454545] hover:bg-[#F1F8F7] hover:text-primary",
              )}
            >
              <Icon className="size-4 shrink-0" strokeWidth={2} aria-hidden />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-[#E8F1EF] pt-3">
        <button
          type="button"
          disabled={pending}
          onClick={handleLogout}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#ba1a1a] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#991414] disabled:opacity-60"
        >
          {pending ? (
            <>
              <BookLoader size="xs" label="جارٍ تسجيل الخروج" showLabel={false} tone="inverse" />
              <span>جارٍ تسجيل الخروج…</span>
            </>
          ) : (
            <>
              <LogOut className="size-4 shrink-0" aria-hidden />
              <span>تسجيل الخروج</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export function TeacherMobileDrawer({
  user,
  open,
  onOpenChange,
}: {
  user: AuthUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Drawer direction="right" open={open} onOpenChange={onOpenChange} autoFocus>
      <DrawerContent aria-describedby={undefined} className="max-w-sm overflow-y-auto bg-white p-4">
        <DrawerTitle className="sr-only">قائمة لوحة المعلم</DrawerTitle>
        <DrawerClose
          aria-label="إغلاق القائمة"
          className="absolute end-2 top-2 rounded-full p-3 hover:bg-primary/10"
        >
          <X className="size-5" aria-hidden />
        </DrawerClose>
        <TeacherNavigationContent user={user} onNavigate={() => onOpenChange(false)} />
      </DrawerContent>
    </Drawer>
  );
}
