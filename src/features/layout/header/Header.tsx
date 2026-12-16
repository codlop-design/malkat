"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { useSettings } from "@/src/features/settings";
import Image from "next/image";
import Link from "next/link";
import NavLinks from "./NavLinks";
import SideMenu from "./SideMenu";
import type { AuthUser } from "@/src/features/auth/types";
import HeaderAuthControl from "@/src/features/auth/components/HeaderAuthControl";
import SideCart from "../../cart/components/SideCart";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import AccountActions from "./AccountActions";
import { getUserRole } from "@/src/features/auth/roles";
import { OrganizationMobileDrawer } from "@/src/features/organization/components/OrganizationNavigation";
import { TeacherMobileDrawer } from "@/src/features/teacher/components/TeacherNavigation";

type HeaderProps = {
  authUser: AuthUser | null;
};

export default function Header({ authUser }: HeaderProps) {
  const { user, isAuthReady } = useAuth();
  const signedIn = isAuthReady && user !== null;
  const activeUser = isAuthReady ? user : authUser;
  const activeRole = getUserRole(activeUser);
  const isTeacher = activeRole === "instructor";
  const isOrganization = activeRole === "organization";
  const showNavLinks =
    activeRole !== "instructor" && activeRole !== "organization";
  const settings = useSettings();
  const logoSrc = settings?.logo ?? "/logo.png";
  const logoAlt = settings?.title ?? "Logo";

  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [isScrolled, setIsScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const nextScrolled = latest > 12;
    if (nextScrolled !== isScrolled) {
      setIsScrolled(nextScrolled);
    }
  });

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (menuOpen) {
      setMenuOpen(false);
    }
  }

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, closeMenu]);

  return (
    <>
      <motion.header
        initial={shouldReduceMotion ? false : { y: -14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`sticky top-0 z-40 border-b backdrop-blur-md transition-all duration-300 ${
          isScrolled
            ? "border-[#E6E6E6] bg-white/95 py-2.5 shadow-[0_6px_24px_rgba(0,0,0,0.06)] md:py-3"
            : "border-[#EFEFEF] bg-white/90 py-3.5 shadow-[0_2px_16px_rgba(0,0,0,0.03)] md:py-4"
        }`}
      >
        <div className="container">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 lg:gap-10">
              <motion.button
                type="button"
                whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#454545] transition-colors hover:bg-[#F5F5F5] lg:hidden"
                onClick={() => setMenuOpen(true)}
                aria-label="فتح القائمة"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
              >
                <Image
                  src="/menu.svg"
                  alt=""
                  width={22}
                  height={22}
                  className="h-auto w-auto object-contain"
                  aria-hidden
                />
              </motion.button>

              <motion.div
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="shrink-0"
              >
                <Link
                  href="/"
                  className="block transition-opacity hover:opacity-90"
                >
                  <Image
                    src={logoSrc}
                    alt={logoAlt}
                    width={120}
                    height={48}
                    className={`w-auto object-contain transition-all duration-300 ${
                      isScrolled ? "h-8 md:h-10" : "h-9 md:h-11"
                    }`}
                    priority
                  />
                </Link>
              </motion.div>

              {showNavLinks ? (
                <NavLinks
                  pathname={pathname}
                  className="hidden items-center gap-1 lg:flex xl:gap-2"
                />
              ) : null}
                
              
            </div>

            <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
              {isAuthReady && (!user || getUserRole(user) === "student") ? (
                <SideCart />
              ) : null}
              {signedIn ? <AccountActions /> : (
              <HeaderAuthControl
                serverUser={authUser}
                showName={false}
                loginClassName="inline-flex h-10 items-center justify-center px-4 sm:px-5 py-0 text-sm font-semibold shadow-xs transition-all duration-200 hover:bg-primary/90 hover:opacity-100 active:scale-[0.97]"
              />
              )}
            </div>
          </div>
        </div>
      </motion.header>

      {isTeacher && activeUser ? (
        <TeacherMobileDrawer
          user={activeUser}
          open={menuOpen}
          onOpenChange={setMenuOpen}
        />
      ) : isOrganization && activeUser ? (
        <OrganizationMobileDrawer
          name={activeUser.name}
          email={activeUser.email}
          open={menuOpen}
          onOpenChange={setMenuOpen}
        />
      ) : (
        <SideMenu
          menuOpen={menuOpen}
          closeMenu={closeMenu}
          pathname={pathname}
          authUser={authUser}
          showNavLinks={showNavLinks}
        />
      )}
    </>
  );
}
