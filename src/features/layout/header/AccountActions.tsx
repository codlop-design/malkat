"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getUserRole, ROLE_LABELS } from "@/src/features/auth/roles";

type AccountMenuItem = { label: string; href?: string };

const roleItems = {
  student: [
    { label: "برامجي", href: "/profile?tab=programs" },
    { label: "طلباتي", href: "/profile?tab=orders" },
  ],
  instructor: [
    { label: "لوحة المعلم", href: "/teacher" },
    { label: "مساري التأهيلي", href: "/teacher/qualification" },
    { label: "طلابي", href: "/teacher/students" },
    { label: "تسليمات الطلاب", href: "/teacher/corrections" },
    { label: "التقارير", href: "/teacher/reports" },
  ],
  organization: [
    { label: "لوحة الجهة", href: "/organization/dashboard" },
    { label: "إدارة المعلمين", href: "/organization/teachers" },
    { label: "متابعة الطلاب", href: "/organization/students-progress" },
    { label: "متابعة المعلمين وطلابهم", href: "/organization/teachers-progress" },
    { label: "التسليمات", href: "/organization/corrections" },
    { label: "شهادات الطلاب", href: "/organization/certificates" },
    { label: "متابعة تأهيل المعلمين", href: "/organization/teacher-qualifications" },
  ],
} satisfies Record<"student" | "instructor" | "organization", AccountMenuItem[]>;

export default function AccountActions() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [panel, setPanel] = useState<"account" | "notifications" | null>(null);
  const [pending, setPending] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!panel) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setPanel(null);
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setPanel(null); trigger.current?.focus(); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", keyboard);
    };
  }, [panel]);
  if (!user) return null;
  const role = getUserRole(user);
  const toggle = (next: typeof panel) => setPanel(panel === next ? null : next);
  async function signOut() {
    setPending(true);
    try { await logout(); setPanel(null); router.replace("/"); router.refresh(); }
    catch { toast.error("تعذر تسجيل الخروج، حاول مرة أخرى"); }
    finally { setPending(false); }
  }
  return (
    <div ref={root} className="relative flex flex-row-reverse items-center gap-2 text-[#181d1c] sm:gap-4">
      <button ref={trigger} type="button" onClick={() => toggle("account")} aria-label={`فتح قائمة حساب ${user.name}`} aria-expanded={panel === "account"} aria-controls="header-account" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#bdc9c6] bg-[#00655c] p-0 text-white focus-visible:outline-2 focus-visible:outline-primary sm:h-[46px] sm:w-auto sm:justify-start sm:gap-2 sm:bg-[#f0f5f2] sm:px-[13px] sm:text-[#181d1c]">
        <span className="flex size-full items-center justify-center rounded-full text-sm font-semibold sm:size-8 sm:bg-[#00655c] sm:text-white">{user.name.trim().charAt(0)}</span>
        <span className="hidden max-w-40 truncate font-semibold sm:block">{user.name}</span>
        <img className="hidden sm:block" src="/header/chevron.svg" alt="" />
      </button>
      <button type="button" aria-label="الإشعارات" aria-expanded={panel === "notifications"} aria-controls="header-notifications" onClick={() => toggle("notifications")} className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#bdc9c6] bg-[#f0f5f2] focus-visible:outline-2 focus-visible:outline-primary sm:size-[46px]"><img className="size-4 sm:size-5" src="/header/bell.svg" alt="" /></button>
      {panel === "account" && <section id="header-account" aria-label="قائمة الحساب" className="absolute end-0 top-[calc(100%+20px)] z-50 w-[min(377px,calc(100vw-32px))] overflow-hidden rounded-3xl border border-[#bdc9c6] bg-white shadow-lg">
        <div className="border-b border-[#bdc9c6] bg-[#f0f5f2] p-4">
          <div className="flex items-center justify-between gap-3"><strong className="truncate">{user.name}</strong>{role && <span className={`rounded-full px-3 py-1 text-sm ${role === "instructor" ? "bg-[#a17806] text-white" : "bg-[#b6f2d9] text-[#044d36]"}`}>{ROLE_LABELS[role]}</span>}</div>
          <p dir="ltr" className="mt-1 truncate text-right text-sm text-[#454545]">{user.email}</p>
        </div>
        <div className="space-y-1 p-2">
          <Link href="/profile?tab=profile" onClick={() => setPanel(null)} className="flex h-10 items-center rounded-xl px-3 hover:bg-[#f0f5f2]">الملف الشخصي</Link>
          {role === "student" ? <Link href="/profile?tab=certificates" onClick={() => setPanel(null)} className="flex h-10 items-center rounded-xl px-3 hover:bg-[#f0f5f2]">الشهادات</Link> : null}
          {role && (roleItems[role] as AccountMenuItem[]).map((item) => item.href ? (
            <Link key={item.label} href={item.href} onClick={() => setPanel(null)} className="flex h-10 items-center rounded-xl px-3 hover:bg-[#f0f5f2]">{item.label}</Link>
          ) : (
            <button key={item.label} type="button" onClick={() => toast.info("هذه الصفحة غير متاحة بعد")} className="flex h-10 w-full items-center rounded-xl px-3 text-right hover:bg-[#f0f5f2]">{item.label}</button>
          ))}
          <div className="my-1 border-t border-[#bdc9c6]" />
          <button disabled={pending} onClick={signOut} type="button" className="flex h-10 w-full items-center gap-2 rounded-xl px-3 text-[#ba1a1a] hover:bg-red-50 disabled:opacity-50">{pending ? <><BookLoader size="xs" label="جارٍ تسجيل الخروج" showLabel={false} /><span>جارٍ تسجيل الخروج…</span></> : "تسجيل الخروج"}</button>
        </div>
      </section>}
      {panel === "notifications" && <section id="header-notifications" aria-label="الإشعارات" className="absolute end-0 top-[calc(100%+20px)] z-50 w-[min(494px,calc(100vw-32px))] overflow-hidden rounded-3xl border border-[#bdc9c6] bg-white shadow-lg">
        <h2 className="border-b border-[#bdc9c6] bg-[#f0f5f2] p-4 font-semibold">الإشعارات</h2>
        <div className="flex flex-col items-center gap-3 px-5 py-8 text-center"><span className="flex size-12 items-center justify-center rounded-full bg-[#f0f5f2]"><img src="/header/bell.svg" alt="" /></span><p className="font-semibold">لا توجد إشعارات</p><p className="text-sm text-[#454545]">ستظهر هنا التنبيهات الخاصة بالاعتمادات والطلبات الجديدة.</p></div>
      </section>}
    </div>
  );
}
