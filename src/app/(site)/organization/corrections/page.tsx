import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationCorrectionsPage from "@/src/features/organization/components/OrganizationCorrectionsPage";

export const dynamic = "force-dynamic";

export default async function OrganizationCorrectionsRoute() {
  const user = await getServerUser();

  if (!user) {
    redirect("/login?redirect=%2Forganization%2Fcorrections");
  }

  if (user.user_type !== "organization") {
    redirect("/profile");
  }

  return <OrganizationCorrectionsPage organizationName={user.name} />;
}
