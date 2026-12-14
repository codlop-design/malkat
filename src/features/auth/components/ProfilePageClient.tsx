"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { getUserRole } from "@/src/features/auth/roles";
import type { AuthUser } from "@/src/features/auth/types";
import TeacherProfileTab from "@/src/features/teacher/components/TeacherProfileTab";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import ProfileSidebar from "@/src/features/auth/components/profile/ProfileSidebar";
import ProfileDetailsTab from "@/src/features/auth/components/profile/ProfileDetailsTab";
import FavouritesTab, {
  type FavouritesTabHandle,
} from "@/src/features/auth/components/profile/FavouritesTab";
import ChangePasswordTab from "@/src/features/auth/components/profile/ChangePasswordTab";
import OrdersTab, {
  type OrdersTabHandle,
} from "@/src/features/auth/components/profile/OrdersTab";

import { parseProfileTab } from "./profile/profileNavigation";
import LearningProfileTab from "./profile/LearningProfileTab";
import StudentRecordsTab from "./profile/StudentRecordsTab";
export default function ProfilePageClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, refreshUser, logout, setUser } = useAuth();
  const [fetchedUser, setFetchedUser] = useState<AuthUser | null>(null);
  const favouritesRef = useRef<FavouritesTabHandle | null>(null);
  const ordersRef = useRef<OrdersTabHandle | null>(null);

  const profileUser = user ?? fetchedUser;
  const isTeacher = getUserRole(profileUser) === "instructor";
  const activeTab = parseProfileTab(searchParams.get("tab"), isTeacher);
  const showPasswordTab = profileUser?.has_password !== false;

  useEffect(() => {
    if (!profileUser || showPasswordTab || activeTab !== "password") {
      return;
    }

    const next = new URLSearchParams(searchParams.toString());
    next.set("tab", "profile");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }, [
    profileUser,
    showPasswordTab,
    activeTab,
    pathname,
    router,
    searchParams,
  ]);

  useEffect(() => {
    if (user) {
      return;
    }

    let cancelled = false;

    void refreshUser().then((current) => {
      if (cancelled) {
        return;
      }

      if (!current) {
        router.replace("/login");
        return;
      }

      setFetchedUser(current);
    });

    return () => {
      cancelled = true;
    };
  }, [user, refreshUser, router]);

  if (!profileUser) {
    return (
      <div className="container flex min-h-[50vh] items-center justify-center py-16">
        <div
          className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent"
          aria-label="جاري التحميل"
        />
      </div>
    );
  }

  async function handleLogout() {
    try {
      await logout();
      toast.success("تم تسجيل الخروج");
      router.replace("/");
      router.refresh();
    } catch {
      toast.error("تعذر تسجيل الخروج، حاول مرة أخرى");
    }
  }

  function setSearchParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    next.set(key, value);

    // Clean up tab-specific params when leaving their tabs.
    if (key === "tab") {
      if (value !== "favourites") {
        next.delete("fav");
      }
      if (value !== "orders") {
        next.delete("statuses");
      }
    }

    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }



  return (
    <div className="profile-page">
      <div className="profile-shell">
        <nav aria-label="مسار الصفحة" className="profile-breadcrumb"><Link href="/">الرئيسية</Link><span aria-hidden="true">‹</span><span>الملف الشخصي</span></nav>

        <div className="profile-grid">
          <ProfileSidebar
            activeTab={activeTab}
            isTeacher={isTeacher}
            onTabClick={(id) => {
                setSearchParam("tab", id);
                if (id === "favourites") {
                  favouritesRef.current?.ensureLoaded();
                }
                if (id === "orders") {
                  ordersRef.current?.ensureLoaded();
                }
            }}
            onLogout={handleLogout}
          />


          <section className="profile-content">
            <div className={activeTab === "profile" ? "block" : "hidden"}>
              <ProfileDetailsTab
                user={profileUser}
                onUserUpdated={(next) => {
                  setUser(next);
                  setFetchedUser(next);
                }}
              />
              {showPasswordTab && <button type="button" className="mt-5 text-sm text-[#00655c] underline underline-offset-4" onClick={() => setSearchParam("tab", "password")}>تغيير كلمة المرور</button>}
            </div>
            {activeTab === "teacher" && isTeacher && <TeacherProfileTab />}
            {activeTab === "programs" && <LearningProfileTab tab="programs" />}
            {(activeTab === "certificates" || activeTab === "assessments") && <StudentRecordsTab key={activeTab} tab={activeTab} /> }
            <div className={activeTab === "favourites" ? "block" : "hidden"}>
              <FavouritesTab ref={favouritesRef} />
            </div>
            <div className={activeTab === "password" ? "block" : "hidden"}>
              <ChangePasswordTab />
            </div>
            <div className={activeTab === "orders" ? "block" : "hidden"}>
              <OrdersTab ref={ordersRef} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
