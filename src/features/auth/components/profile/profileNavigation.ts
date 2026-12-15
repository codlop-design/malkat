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

const TEACHER_HIDDEN_TABS = new Set<ProfileTabId>(["programs", "favourites", "orders"]);
const ORGANIZATION_HIDDEN_TABS = new Set<ProfileTabId>([
  "certificates",
  "assessments",
  "favourites",
  "orders",
]);

export function getProfileNavigation(
  isTeacher: boolean,
  isStudent: boolean,
  isOrganization = false,
) {
  return profileNavigation.filter(
    (tab) => (tab.id !== "teacher" || isTeacher)
      && (!isTeacher || !TEACHER_HIDDEN_TABS.has(tab.id))
      && (!isOrganization || !ORGANIZATION_HIDDEN_TABS.has(tab.id))
      && (isStudent || (tab.id !== "certificates" && tab.id !== "assessments")),
  );
}

export function parseProfileTab(
  value: string | null,
  isTeacher = false,
  isStudent = true,
  isOrganization = false,
): ProfileTabId {
  if (value === "password") return value;
  if (value === "teacher" && !isTeacher) return "profile";
  if (isTeacher && value && TEACHER_HIDDEN_TABS.has(value as ProfileTabId)) return "profile";
  if (isOrganization && value && ORGANIZATION_HIDDEN_TABS.has(value as ProfileTabId)) return "profile";
  if ((value === "certificates" || value === "assessments") && !isStudent) return "profile";
  return profileNavigation.find((tab) => tab.id === value)?.id ?? "profile";
}
