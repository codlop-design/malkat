"use client";

import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import type { AuthUser } from "@/src/features/auth/types";
import { cn } from "@/src/lib/utils";

type TeacherShellProps = {
  user: AuthUser;
  children: ReactNode;
};

const TEACHER_NAV_ITEMS = [
  { href: "/teacher", label: "الرئيسية", icon: LayoutDashboard, exact: true },
  { href: "/teacher/qualification", label: "مسار التأهيل", icon: Award },
  { href: "/teacher/courses", label: "البرامج", icon: BookOpen },
  { href: "/teacher/students", label: "الطلاب", icon: Users },
  { href: "/teacher/corrections", label: "مراجعة التسليمات", icon: ClipboardCheck },
  { href: "/teacher/reports", label: "التقارير", icon: BarChart3 },
] as const;

export default function TeacherShell({ user, children }: TeacherShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F7FAF9] py-6 sm:py-8" dir="rtl">
      <div className="container">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-primary/15 bg-white p-4 shadow-[0_12px_32px_rgba(0,128,117,0.06)]">
              <div className="mb-4 border-b border-[#E8F1EF] pb-4">
                <span className="inline-flex items-center rounded-full bg-[#E8F6F4] px-3 py-1 text-xs font-bold text-primary">
                  لوحة المعلم
                </span>
                <p className="mt-2 truncate text-base font-bold text-[#171717]">
                  {user.name}
                </p>
                <p className="truncate text-xs text-[#6B7280]">{user.email}</p>
              </div>

              <nav
                aria-label="تنقل لوحة المعلم"
                className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0"
              >
                {TEACHER_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    "exact" in item && item.exact
                      ? pathname === item.href
                      : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all",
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
            </div>
          </aside>

          <section className="min-w-0">{children}</section>
        </div>
      </div>
    </div>
  );
}
