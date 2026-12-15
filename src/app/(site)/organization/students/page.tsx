import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationStudentsPage from "@/src/features/organization/components/OrganizationStudentsPage";

export const dynamic = "force-dynamic";

type SearchParams = {
  action?: string;
  search?: string;
  status?: string;
  page?: string;
  teacher_slug?: string;
};

export default async function OrganizationStudentsRoute({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await getServerUser();
  const params = await searchParams;

  if (!user) redirect("/login?redirect=%2Forganization%2Fstudents");
  if (user.user_type !== "organization") redirect("/profile");

  const initialStatus = params.status === "active" || params.status === "inactive" ? params.status : "all";
  const initialPage = Math.max(1, Number(params.page ?? 1) || 1);

  return (
    <OrganizationStudentsPage
      organizationName={user.name}
      initialOpenAdd={params.action === "add"}
      initialSearch={params.search ?? ""}
      initialStatus={initialStatus}
      initialPage={initialPage}
      initialTeacherSlug={params.teacher_slug ?? ""}
    />
  );
}
