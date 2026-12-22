import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationTeacherFoundationCorrectionsPage from "@/src/features/organization/components/OrganizationTeacherFoundationCorrectionsPage";

export const dynamic = "force-dynamic";

export default async function OrganizationTeacherFoundationCorrectionsRoute() {
  const user = await getServerUser();

  if (!user) {
    redirect(
      "/login?redirect=%2Forganization%2Fteacher-foundation%2Fcorrections",
    );
  }

  if (user.user_type !== "organization") {
    redirect("/profile");
  }

  return (
    <OrganizationTeacherFoundationCorrectionsPage organizationName={user.name} />
  );
}
