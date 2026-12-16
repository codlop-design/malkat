"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { AuthUser } from "@/src/features/auth/types";
import HeaderAuthControl from "@/src/features/auth/components/HeaderAuthControl";
import { useSettings } from "@/src/features/settings";
import NavLinks from "./NavLinks";

type SideMenuProps = {
  menuOpen: boolean;
  closeMenu: () => void;
  pathname: string;
  authUser: AuthUser | null;
  showNavLinks?: boolean;
};

export default function SideMenu({
  menuOpen,
  closeMenu,
  pathname,
  authUser,
  showNavLinks = true,
}: SideMenuProps) {
  const settings = useSettings();
  const logoSrc = settings?.logo ?? "/logo.png";
  const logoAlt = settings?.title ?? "Logo";

  return (
    <AnimatePresence>
      {menuOpen && (
        <>
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-60 bg-black/40 backdrop-blur-[2px] lg:hidden"
            onClick={closeMenu}
            aria-label="إغلاق القائمة"
          />

          <motion.aside
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="قائمة التنقل"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              type: "tween",
              duration: 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed inset-y-0 inset-s-0 z-70 flex w-[min(320px,88vw)] flex-col bg-white shadow-[8px_0_32px_rgba(0,0,0,0.12)] lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-2">
              <Link href="/" onClick={closeMenu} className="shrink-0">
                <Image
                  src={logoSrc}
                  alt={logoAlt}
                  width={88}
                  height={32}
                  className="h-10 w-auto max-w-[88px] object-contain"
                  unoptimized={logoSrc.startsWith("http")}
                />
              </Link>
              
              <button
                type="button"
                onClick={closeMenu}
                className="flex size-10 items-center justify-center rounded-full text-[#454545] transition-colors hover:bg-[#F5F5F5]"
                aria-label="إغلاق القائمة"
              >
                <X className="size-6" strokeWidth={1.75} />
              </button>
            </div>

            {showNavLinks ? (
              <NavLinks
                pathname={pathname}
                variant="mobile"
                className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-2 text-right"
                onNavigate={closeMenu}
              />
            ) : (
              <div className="flex-1" />
            )}

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="border-t border-[#E5E5E5] bg-[#FAFDFC] px-2 py-3"
            >
              <HeaderAuthControl
                serverUser={authUser}
                onNavigate={closeMenu}
                animateAttention
                loginLabel="سجّل وانضم إلينا"
                loginStartIcon={
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
                    <Sparkles className="size-4 text-white" strokeWidth={2} aria-hidden />
                  </span>
                }
                loginEndIcon={
                  <ArrowLeft
                    className="ms-auto size-4 shrink-0 text-white/85 transition-transform duration-200 group-hover:-translate-x-1"
                    strokeWidth={2}
                    aria-hidden
                  />
                }
                loginClassName="group flex w-full items-center gap-3 rounded-2xl bg-gradient-to-l from-[#008075] via-[#009688] to-[#006B62] px-4 py-3 text-base font-bold text-white shadow-[0_8px_20px_rgba(0,128,117,0.24)] ring-1 ring-white/20 ring-inset transition-all duration-200 hover:opacity-100 hover:shadow-[0_10px_24px_rgba(0,128,117,0.34)] active:scale-[0.98]"
                profileClassName="w-full justify-start gap-3 py-1"
                nameClassName="inline text-base"
              />
            </motion.div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
