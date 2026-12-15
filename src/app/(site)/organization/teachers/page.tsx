import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationTeachersPage from "@/src/features/organization/components/OrganizationTeachersPage";

export const dynamic = "force-dynamic";

export default async function OrganizationTeachersRoute({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; created?: string }>;
}) {
  const user = await getServerUser();
  const params = await searchParams;

  if (!user) {
    redirect("/login?redirect=%2Forganization%2Fteachers");
  }

  if (user.user_type !== "organization") {
    redirect("/profile");
  }

  return (
    <OrganizationTeachersPage
      organizationName={user.name}
      initialSuccess={params.created === "1"}
      initialOpenAdd={params.action === "add"}
    />
  );
}
