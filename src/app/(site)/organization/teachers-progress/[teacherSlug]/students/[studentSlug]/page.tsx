import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationStudentProgressPage from "@/src/features/organization/components/OrganizationStudentProgressPage";

export const dynamic = "force-dynamic";

export default async function OrganizationStudentProgressRoute({
  params,
  searchParams,
}: {
  params: Promise<{ teacherSlug: string; studentSlug: string }>;
  searchParams: Promise<{ fromSearch?: string; fromActive?: string; fromPage?: string }>;
}) {
  const user = await getServerUser();
  const [{ teacherSlug, studentSlug }, returnParams] = await Promise.all([params, searchParams]);
  const route = `/organization/teachers-progress/${teacherSlug}/students/${studentSlug}`;
  if (!user) redirect(`/login?redirect=${encodeURIComponent(route)}`);
  if (user.user_type !== "organization") redirect("/profile");
  return <OrganizationStudentProgressPage teacherSlug={teacherSlug} studentSlug={studentSlug} returnParams={returnParams} />;
}
