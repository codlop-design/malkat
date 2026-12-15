import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationTeacherQualificationsPage from "@/src/features/organization/components/OrganizationTeacherQualificationsPage";

export const dynamic = "force-dynamic";

export default async function OrganizationTeacherQualificationsRoute({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  const user = await getServerUser();
  const params = await searchParams;

  if (!user) {
    redirect("/login?redirect=%2Forganization%2Fteacher-qualifications");
  }

  if (user.user_type !== "organization") {
    redirect("/profile");
  }

  const status = params.status === "pending" || params.status === "accepted" || params.status === "rejected" ? params.status : "all";
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  return <OrganizationTeacherQualificationsPage organizationName={user.name} initialSearch={params.search ?? ""} initialFilter={status} initialPage={page} />;
}
