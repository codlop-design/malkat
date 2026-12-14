"use client";
import { useState } from "react";
import { profileNavigation, type ProfileTabId } from "./profileNavigation";
type Props = {
  activeTab: ProfileTabId;
  onTabClick: (id: ProfileTabId) => void;
  onLogout: () => Promise<void>;
};
export default function ProfileSidebar({ activeTab, onTabClick, onLogout }: Props) {
  const [pending, setPending] = useState(false);
  return <aside className="profile-sidebar">
    <nav aria-label="أقسام الحساب" className="profile-navigation">
      {profileNavigation.map(({ id, label }, index) => <div key={id}>
        {index === 4 && <hr className="profile-navigation-divider" />}
        <button type="button" aria-current={activeTab === id ? "page" : undefined} onClick={() => onTabClick(id)} className={`profile-navigation-item ${activeTab === id ? "is-active" : ""}`}>
          <span className="profile-navigation-icon"><img src={`/profile/${id}.svg`} alt="" /></span>
          <span>{label}</span>
        </button>
      </div>)}
    </nav>
    <button type="button" disabled={pending} className="profile-logout" onClick={async () => { setPending(true); try { await onLogout(); } finally { setPending(false); } }}>
      <span className="profile-navigation-icon"><img src="/profile/logout.svg" alt="" /></span>
      {pending ? "جارٍ تسجيل الخروج…" : "تسجيل الخروج"}
    </button>
  </aside>;
}
