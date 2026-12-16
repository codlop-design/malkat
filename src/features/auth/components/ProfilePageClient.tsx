"use client";

import { ChevronLeft } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import BookLoader from "@/src/components/BookLoader";
import { getRoleHomePath, getUserRole } from "@/src/features/auth/roles";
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
import OrganizationProgramsTab from "./profile/OrganizationProgramsTab";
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
  const isStudent = getUserRole(profileUser) === "student";
  const isOrganization = getUserRole(profileUser) === "organization";
  const requestedTab = searchParams.get("tab");
  const activeTab = parseProfileTab(requestedTab, isTeacher, isStudent, isOrganization);
  const showPasswordTab = profileUser?.has_password !== false;

  useEffect(() => {
    if (requestedTab && requestedTab !== activeTab) {
      const next = new URLSearchParams(searchParams.toString());
      next.set("tab", activeTab);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    }
  }, [requestedTab, activeTab, pathname, router, searchParams]);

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
        <BookLoader size="lg" label="جارٍ تحميل الملف الشخصي…" />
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
        <nav aria-label="مسار الصفحة" className="profile-breadcrumb">
          <Link href={getRoleHomePath(getUserRole(profileUser))}>الرئيسية</Link>
          <ChevronLeft className="size-3.5 text-[#8a9894]" aria-hidden="true" />
          <span className="font-semibold text-[#181d1c]">الملف الشخصي</span>
        </nav>

        <div className={isTeacher || isOrganization ? "" : "profile-grid"}>
          {!isTeacher && !isOrganization ? (
            <ProfileSidebar
              user={profileUser}
              activeTab={activeTab}
              isTeacher={isTeacher}
              isStudent={isStudent}
              isOrganization={isOrganization}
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
          ) : null}


          <section className="profile-content">
            <div className={activeTab === "profile" ? "block" : "hidden"}>
              <ProfileDetailsTab
                user={profileUser}
                onRequestPasswordChange={showPasswordTab ? () => setSearchParam("tab", "password") : undefined}
                onUserUpdated={(next) => {
                  setUser(next);
                  setFetchedUser(next);
                }}
              />
            </div>
            {activeTab === "teacher" && isTeacher && <TeacherProfileTab />}
            {activeTab === "programs" && isStudent && <LearningProfileTab tab="programs" />}
            {activeTab === "programs" && isOrganization && <OrganizationProgramsTab />}
            {(activeTab === "certificates" || activeTab === "assessments") && <StudentRecordsTab key={activeTab} tab={activeTab} /> }
            {isStudent ? (
              <div className={activeTab === "favourites" ? "block" : "hidden"}>
                <FavouritesTab ref={favouritesRef} />
              </div>
            ) : null}
            <div className={activeTab === "password" ? "block" : "hidden"}>
              <ChangePasswordTab />
            </div>
            {isStudent ? (
              <div className={activeTab === "orders" ? "block" : "hidden"}>
                <OrdersTab ref={ordersRef} />
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
