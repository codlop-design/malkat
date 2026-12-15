import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationTeachersProgressPage from "@/src/features/organization/components/OrganizationTeachersProgressPage";

export const dynamic = "force-dynamic";

export default async function OrganizationTeachersProgressRoute() {
  const user = await getServerUser();
  if (!user) redirect("/login?redirect=%2Forganization%2Fteachers-progress");
  if (user.user_type !== "organization") redirect("/profile");
  return <OrganizationTeachersProgressPage />;
}
