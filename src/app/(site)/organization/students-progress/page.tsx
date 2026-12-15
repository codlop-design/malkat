import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationStudentsProgressPage from "@/src/features/organization/components/OrganizationStudentsProgressPage";

export const dynamic = "force-dynamic";

export default async function OrganizationStudentsProgressRoute() {
  const user = await getServerUser();
  if (!user) redirect("/login?redirect=%2Forganization%2Fstudents-progress");
  if (user.user_type !== "organization") redirect("/profile");

  return <OrganizationStudentsProgressPage organizationName={user.name} />;
}
