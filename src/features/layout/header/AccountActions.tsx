"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getUserRole, ROLE_LABELS } from "@/src/features/auth/roles";

const roleItems = {
  student: ["دوراتي", "طلباتي"],
  instructor: ["مساري التأهيلي", "طلابي", "تسليمات الطلاب"],
  organization: ["معلمو الجهة", "متابعة الإنجاز"],
};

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
    <div ref={root} className="relative flex flex-row-reverse items-center gap-4 text-[#181d1c]">
      <button ref={trigger} type="button" onClick={() => toggle("account")} aria-expanded={panel === "account"} aria-controls="header-account" className="flex h-[46px] items-center gap-2 rounded-full border border-[#bdc9c6] bg-[#f0f5f2] px-[13px] focus-visible:outline-2 focus-visible:outline-primary">
        <span className="flex size-8 items-center justify-center rounded-full bg-[#00655c] text-sm font-semibold text-white">{user.name.trim().charAt(0)}</span>
        <span className="hidden max-w-40 truncate font-semibold sm:block">{user.name}</span>
        <img src="/header/chevron.svg" alt="" />
      </button>
      <button type="button" aria-label="الإشعارات" aria-expanded={panel === "notifications"} aria-controls="header-notifications" onClick={() => toggle("notifications")} className="flex size-[46px] items-center justify-center rounded-full border border-[#bdc9c6] bg-[#f0f5f2] focus-visible:outline-2 focus-visible:outline-primary"><img src="/header/bell.svg" alt="" /></button>
      {panel === "account" && <section id="header-account" aria-label="قائمة الحساب" className="absolute end-0 top-[calc(100%+20px)] z-50 w-[min(377px,calc(100vw-32px))] overflow-hidden rounded-3xl border border-[#bdc9c6] bg-white shadow-lg">
        <div className="border-b border-[#bdc9c6] bg-[#f0f5f2] p-4">
          <div className="flex items-center justify-between gap-3"><strong className="truncate">{user.name}</strong>{role && <span className={`rounded-full px-3 py-1 text-sm ${role === "instructor" ? "bg-[#a17806] text-white" : "bg-[#b6f2d9] text-[#044d36]"}`}>{ROLE_LABELS[role]}</span>}</div>
          <p dir="ltr" className="mt-1 truncate text-right text-sm text-[#454545]">{user.email}</p>
        </div>
        <div className="space-y-1 p-2">
          <Link href="/profile" onClick={() => setPanel(null)} className="flex h-10 items-center rounded-xl px-3 hover:bg-[#f0f5f2]">الملف الشخصي</Link>
          {role && roleItems[role].map(label => <button key={label} type="button" onClick={() => toast.info("هذه الصفحة غير متاحة بعد")} className="flex h-10 w-full items-center rounded-xl px-3 text-right hover:bg-[#f0f5f2]">{label}</button>)}
          <div className="my-1 border-t border-[#bdc9c6]" />
          <button disabled={pending} onClick={signOut} type="button" className="flex h-10 w-full items-center rounded-xl px-3 text-[#ba1a1a] hover:bg-red-50 disabled:opacity-50">{pending ? "جارٍ تسجيل الخروج…" : "تسجيل الخروج"}</button>
        </div>
      </section>}
      {panel === "notifications" && <section id="header-notifications" aria-label="الإشعارات" className="absolute end-0 top-[calc(100%+20px)] z-50 w-[min(494px,calc(100vw-32px))] overflow-hidden rounded-3xl border border-[#bdc9c6] bg-white shadow-lg">
        <h2 className="border-b border-[#bdc9c6] bg-[#f0f5f2] p-4 font-semibold">الإشعارات</h2>
        <div className="flex flex-col items-center gap-3 px-5 py-8 text-center"><span className="flex size-12 items-center justify-center rounded-full bg-[#f0f5f2]"><img src="/header/bell.svg" alt="" /></span><p className="font-semibold">لا توجد إشعارات</p><p className="text-sm text-[#454545]">ستظهر هنا التنبيهات الخاصة بالاعتمادات والطلبات الجديدة.</p></div>
      </section>}
    </div>
  );
}
