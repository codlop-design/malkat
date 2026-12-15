import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationTeacherProgressPage from "@/src/features/organization/components/OrganizationTeacherProgressPage";

export const dynamic = "force-dynamic";

export default async function OrganizationTeacherProgressRoute({
  params,
}: {
  params: Promise<{ teacherSlug: string }>;
}) {
  const user = await getServerUser();
  const { teacherSlug } = await params;
  if (!user) redirect(`/login?redirect=${encodeURIComponent(`/organization/teachers-progress/${teacherSlug}`)}`);
  if (user.user_type !== "organization") redirect("/profile");
  return <OrganizationTeacherProgressPage teacherSlug={teacherSlug} />;
}
