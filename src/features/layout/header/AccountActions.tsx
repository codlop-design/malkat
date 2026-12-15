"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getUserRole, ROLE_LABELS } from "@/src/features/auth/roles";

type AccountMenuItem = { label: string; href?: string; icon?: string };

const roleItems = {
  student: [
    { label: "برامجي", href: "/profile?tab=programs", icon: "/profile/programs.svg" },
    { label: "الشهادات", href: "/profile?tab=certificates", icon: "/profile/certificates.svg" },
    { label: "التقويمات", href: "/profile?tab=assessments", icon: "/profile/assessments.svg" },
    { label: "المفضلة", href: "/profile?tab=favourites", icon: "/profile/favourites.svg" },
    { label: "طلباتي", href: "/profile?tab=orders", icon: "/profile/orders.svg" },
  ],
  instructor: [],
  organization: [],
} satisfies Record<"student" | "instructor" | "organization", AccountMenuItem[]>;

export default function AccountActions() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [accountOpen, setAccountOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!accountOpen) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setAccountOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", keyboard);
    };
  }, [accountOpen]);
  if (!user) return null;
  const role = getUserRole(user);
  const dashboardHref = role === "instructor"
    ? "/teacher"
    : role === "organization"
      ? "/organization/dashboard"
      : null;
  async function signOut() {
    setPending(true);
    try { await logout(); setAccountOpen(false); router.replace("/"); router.refresh(); }
    catch { toast.error("تعذر تسجيل الخروج، حاول مرة أخرى"); }
    finally { setPending(false); }
  }
  return (
    <div ref={root} className="relative flex flex-row-reverse items-center gap-2 text-[#181d1c] sm:gap-4">
      <button ref={trigger} type="button" onClick={() => setAccountOpen((open) => !open)} aria-label={`فتح قائمة حساب ${user.name}`} aria-expanded={accountOpen} aria-controls="header-account" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#bdc9c6] bg-[#00655c] p-0 text-white focus-visible:outline-2 focus-visible:outline-primary sm:h-[46px] sm:w-auto sm:justify-start sm:gap-2 sm:bg-[#f0f5f2] sm:px-[13px] sm:text-[#181d1c]">
        <span className="flex size-full items-center justify-center rounded-full text-sm font-semibold sm:size-8 sm:bg-[#00655c] sm:text-white">{user.name.trim().charAt(0)}</span>
        <span className="hidden max-w-40 truncate font-semibold sm:block">{user.name}</span>
        <img className="hidden sm:block" src="/header/chevron.svg" alt="" />
      </button>
      {accountOpen && <section id="header-account" aria-label="قائمة الحساب" className="absolute end-0 top-[calc(100%+20px)] z-50 w-[min(377px,calc(100vw-32px))] overflow-hidden rounded-3xl border border-[#bdc9c6] bg-white shadow-lg">
        <div className="border-b border-[#bdc9c6] bg-[#f0f5f2] p-4">
          <div className="flex items-center justify-between gap-3"><strong className="truncate">{user.name}</strong>{role && <span className={`rounded-full px-3 py-1 text-sm ${role === "instructor" ? "bg-[#a17806] text-white" : "bg-[#b6f2d9] text-[#044d36]"}`}>{ROLE_LABELS[role]}</span>}</div>
          <p dir="ltr" className="mt-1 truncate text-right text-sm text-[#454545]">{user.email}</p>
        </div>
        <div className="space-y-1 p-2">
          <Link href="/profile?tab=profile" onClick={() => setAccountOpen(false)} className="flex h-10 items-center gap-3 rounded-xl px-3 hover:bg-[#f0f5f2]">
            <img src="/profile/profile-figma.svg" alt="" />
            <span>الملف الشخصي</span>
          </Link>
          {dashboardHref ? (
            <Link href={dashboardHref} onClick={() => setAccountOpen(false)} className="flex h-10 items-center gap-3 rounded-xl px-3 hover:bg-[#f0f5f2]">
              <img src="/profile/dashboard-figma.svg" alt="" />
              <span>لوحة التحكم</span>
            </Link>
          ) : null}
          {role && (roleItems[role] as AccountMenuItem[]).map((item) => item.href ? (
            <Link key={item.label} href={item.href} onClick={() => setAccountOpen(false)} className="flex h-10 items-center gap-3 rounded-xl px-3 hover:bg-[#f0f5f2]">
              {item.icon ? <img src={item.icon} alt="" className="size-[19.5px] object-contain" style={{ filter: "brightness(0) saturate(100%) invert(27%) sepia(17%) saturate(2571%) hue-rotate(129deg) brightness(91%) contrast(101%)" }} /> : null}
              <span>{item.label}</span>
            </Link>
          ) : (
            <button key={item.label} type="button" onClick={() => toast.info("هذه الصفحة غير متاحة بعد")} className="flex h-10 w-full items-center rounded-xl px-3 text-right hover:bg-[#f0f5f2]">{item.label}</button>
          ))}
          <div className="my-1 border-t border-[#bdc9c6]" />
          <button disabled={pending} onClick={signOut} type="button" className="flex h-10 w-full items-center gap-2 rounded-xl px-3 text-[#ba1a1a] hover:bg-red-50 disabled:opacity-50">
            {pending ? (
              <><BookLoader size="xs" label="جارٍ تسجيل الخروج" showLabel={false} /><span>جارٍ تسجيل الخروج…</span></>
            ) : (
              <><img src="/profile/logout-figma.svg" alt="" /><span>تسجيل الخروج</span></>
            )}
          </button>
        </div>
      </section>}
    </div>
  );
}
