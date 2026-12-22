"use client";

import {
  Activity,
  Award,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Network,
  UserRoundPlus,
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
import { cn } from "@/src/lib/utils";

const items = [
  { href: "/organization/dashboard", label: "الرئيسية", icon: LayoutDashboard, exact: true },
  { href: "/organization/teachers", label: "إدارة المعلمين", icon: Users },
  { href: "/organization/students", label: "إدارة الطلاب", icon: UserRoundPlus },
  { href: "/organization/teacher-qualifications", label: "متابعة تأهيل المعلمين", icon: GraduationCap },
  { href: "/organization/teacher-foundation/corrections", label: "تسليمات المعلمين", icon: FileCheck2 },
  { href: "/organization/teachers-progress", label: "متابعة المعلمين وطلابهم", icon: Network },
  { href: "/organization/students-progress", label: "متابعة الطلاب", icon: Activity },
  { href: "/organization/corrections", label: "التسليمات", icon: ClipboardCheck },
  { href: "/organization/certificates", label: "شهادات الطلاب", icon: Award },
];

function OrganizationNavigationContent({
  name,
  email,
  onNavigate,
}: {
  name: string;
  email?: string | null;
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
          لوحة الجهة
        </span>
        <Link
          href="/profile"
          onClick={onNavigate}
          className="mt-2 block font-bold text-[#171717] transition-colors hover:text-primary [overflow-wrap:anywhere]"
        >
          <bdi>{name}</bdi>
        </Link>
        <p className="text-xs text-[#6B7280] [overflow-wrap:anywhere]">
          <bdi dir="ltr">{email}</bdi>
        </p>
      </div>
      <nav aria-label="تنقل لوحة الجهة" className="flex flex-1 flex-col gap-1.5">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = pathname === href || (!exact && pathname.startsWith(href + "/"));
          return (
            <Link
              key={href}
              href={href}
              prefetch={false}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-start text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                active
                  ? "bg-primary text-white shadow-[0_8px_20px_rgba(0,128,117,0.22)]"
                  : "text-[#454545] hover:bg-[#F1F8F7] hover:text-primary",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {label}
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

export function OrganizationMobileDrawer({
  name,
  email,
  open,
  onOpenChange,
}: {
  name: string;
  email?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Drawer direction="right" open={open} onOpenChange={onOpenChange} autoFocus>
      <DrawerContent aria-describedby={undefined} className="max-w-sm overflow-y-auto bg-white p-4">
        <DrawerTitle className="sr-only">قائمة لوحة التحكم</DrawerTitle>
        <DrawerClose
          aria-label="إغلاق القائمة"
          className="absolute end-2 top-2 rounded-full p-3 hover:bg-primary/10"
        >
          <X className="size-5" aria-hidden />
        </DrawerClose>
        <OrganizationNavigationContent
          name={name}
          email={email}
          onNavigate={() => onOpenChange(false)}
        />
      </DrawerContent>
    </Drawer>
  );
}

export default function OrganizationNavigation({ name, email }: { name: string; email?: string | null }) {
  return (
    <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-3xl border border-primary/15 bg-white p-4 shadow-[0_12px_32px_rgba(0,128,117,0.06)] lg:block">
      <OrganizationNavigationContent name={name} email={email} />
    </aside>
  );
}
