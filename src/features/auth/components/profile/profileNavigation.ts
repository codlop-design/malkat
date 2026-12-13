export const profileNavigation = [
  { id: "profile", label: "الملف الشخصي" },
  { id: "programs", label: "برامجي" },
  { id: "certificates", label: "الشهادات" },
  { id: "assessments", label: "التقويمات" },
  { id: "favourites", label: "المفضلة" },
  { id: "orders", label: "طلباتي" },
] as const;
export type ProfileTabId = (typeof profileNavigation)[number]["id"] | "password";
export function parseProfileTab(value: string | null): ProfileTabId {
  if (value === "password") return value;
  return profileNavigation.find(tab => tab.id === value)?.id ?? "profile";
}
