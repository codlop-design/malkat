"use client";
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { useState } from "react";
import BookLoader from "@/src/components/BookLoader";
import { getProfileNavigation, type ProfileTabId } from "./profileNavigation";
type Props = {
  activeTab: ProfileTabId;
  isTeacher?: boolean;
  isStudent?: boolean;
  isOrganization?: boolean;
  onTabClick: (id: ProfileTabId) => void;
  onLogout: () => Promise<void>;
};
export default function ProfileSidebar({
  activeTab,
  isTeacher = false,
  isStudent = false,
  isOrganization = false,
  onTabClick,
  onLogout,
}: Props) {
  const [pending, setPending] = useState(false);
  const items = getProfileNavigation(isTeacher, isStudent, isOrganization);

  return <aside className="profile-sidebar">
    <nav aria-label="أقسام الحساب" className="profile-navigation">
      {items.map(({ id, label }) => <div key={id}>
        {id === "favourites" && <hr className="profile-navigation-divider" />}
        {id === "teacher" ? (
          <Link href="/teacher" className="profile-navigation-item">
            <span className="profile-navigation-icon">
              <LayoutDashboard className="size-4" aria-hidden />
            </span>
            <span>{label}</span>
          </Link>
        ) : (
          <button type="button" aria-current={activeTab === id ? "page" : undefined} onClick={() => onTabClick(id)} className={`profile-navigation-item ${activeTab === id ? "is-active" : ""}`}>
            <span className="profile-navigation-icon">
              <img src={`/profile/${id}.svg`} alt="" />
            </span>
            <span>{label}</span>
          </button>
        )}
      </div>)}
    </nav>
    <button type="button" disabled={pending} className="profile-logout" onClick={async () => { setPending(true); try { await onLogout(); } finally { setPending(false); } }}>
      <span className="profile-navigation-icon"><img src="/profile/logout.svg" alt="" /></span>
      {pending ? <><BookLoader size="xs" label="جارٍ تسجيل الخروج" showLabel={false} /><span>جارٍ تسجيل الخروج…</span></> : "تسجيل الخروج"}
    </button>
  </aside>;
}
