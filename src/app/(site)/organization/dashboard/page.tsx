import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationDashboardPage from "@/src/features/organization/components/OrganizationDashboardPage";

export const dynamic = "force-dynamic";

export default async function OrganizationDashboardRoute() {
  const user = await getServerUser();

  if (!user) {
    redirect("/login?redirect=%2Forganization%2Fdashboard");
  }

  if (user.user_type !== "organization") {
    redirect("/profile");
  }

  return <OrganizationDashboardPage organizationName={user.name} />;
}
