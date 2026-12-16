"use client";
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { useState } from "react";
import BookLoader from "@/src/components/BookLoader";
import { getUserRole, ROLE_LABELS } from "@/src/features/auth/roles";
import type { AuthUser } from "@/src/features/auth/types";
import { getProfileNavigation, type ProfileTabId } from "./profileNavigation";

type Props = {
  user?: AuthUser;
  activeTab: ProfileTabId;
  isTeacher?: boolean;
  isStudent?: boolean;
  isOrganization?: boolean;
  onTabClick: (id: ProfileTabId) => void;
  onLogout: () => Promise<void>;
};

export default function ProfileSidebar({
  user,
  activeTab,
  isTeacher = false,
  isStudent = false,
  isOrganization = false,
  onTabClick,
  onLogout,
}: Props) {
  const [pending, setPending] = useState(false);
  if (isTeacher || isOrganization) return null;
  const items = getProfileNavigation(isTeacher, isStudent, isOrganization);
  const role = user ? getUserRole(user) : null;

  return (
    <aside className="profile-sidebar hidden lg:block lg:sticky lg:top-24 lg:self-start">
      <div className="profile-navigation">
        {user ? (
          <div className="mb-2 flex items-center gap-3 border-b border-[#e8f1ef] px-2 pb-3.5 pt-1 max-md:col-span-2">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#008075] text-base font-bold text-white shadow-xs">
              {user.name.trim().charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-bold text-[#181d1c]">
                  {user.name}
                </p>
                {role ? (
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      role === "instructor"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-[#e8f6f4] text-[#00655c]"
                    }`}
                  >
                    {ROLE_LABELS[role]}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 truncate text-xs text-[#6b7280]" dir="ltr">
                {user.email}
              </p>
            </div>
          </div>
        ) : null}

        <nav aria-label="أقسام الحساب" className="contents">
          {items.map(({ id, label }) => (
            <div key={id}>
              {id === "favourites" && <hr className="profile-navigation-divider" />}
              {id === "teacher" ? (
                <Link href="/teacher" className="profile-navigation-item">
                  <span className="profile-navigation-icon">
                    <LayoutDashboard className="size-4" aria-hidden />
                  </span>
                  <span>{label}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  aria-current={activeTab === id ? "page" : undefined}
                  onClick={() => onTabClick(id)}
                  className={`profile-navigation-item ${activeTab === id ? "is-active" : ""}`}
                >
                  <span className="profile-navigation-icon">
                    <img src={`/profile/${id}.svg`} alt="" />
                  </span>
                  <span>{label}</span>
                </button>
              )}
            </div>
          ))}
        </nav>
      </div>

      <button
        type="button"
        disabled={pending}
        className="profile-logout"
        onClick={async () => {
          setPending(true);
          try {
            await onLogout();
          } finally {
            setPending(false);
          }
        }}
      >
        <span className="profile-navigation-icon">
          <img src="/profile/logout.svg" alt="" />
        </span>
        {pending ? (
          <>
            <BookLoader size="xs" label="جارٍ تسجيل الخروج" showLabel={false} tone="inverse" />
            <span>جارٍ تسجيل الخروج…</span>
          </>
        ) : (
          "تسجيل الخروج"
        )}
      </button>
    </aside>
  );
}
