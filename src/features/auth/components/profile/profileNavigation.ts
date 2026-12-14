export const profileNavigation = [
  { id: "profile", label: "الملف الشخصي" },
  { id: "teacher", label: "لوحة المعلم" },
  { id: "programs", label: "برامجي" },
  { id: "certificates", label: "الشهادات" },
  { id: "assessments", label: "التقويمات" },
  { id: "favourites", label: "المفضلة" },
  { id: "orders", label: "طلباتي" },
] as const;

export type ProfileTabId = (typeof profileNavigation)[number]["id"] | "password";

export function getProfileNavigation(isTeacher: boolean) {
  return profileNavigation.filter(
    (tab) => tab.id !== "teacher" || isTeacher,
  );
}

export function parseProfileTab(
  value: string | null,
  isTeacher = false,
): ProfileTabId {
  if (value === "password") return value;
  if (value === "teacher" && !isTeacher) return "profile";
  return profileNavigation.find((tab) => tab.id === value)?.id ?? "profile";
}
