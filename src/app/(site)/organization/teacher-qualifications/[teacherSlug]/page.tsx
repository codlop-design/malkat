import { redirect } from "next/navigation";
import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationTeacherQualificationDetailsPage from "@/src/features/organization/components/OrganizationTeacherQualificationDetailsPage";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ teacherSlug: string }>;
  searchParams: Promise<{
    returnSearch?: string;
    returnFilter?: string;
    returnPage?: string;
  }>;
};

export default async function OrganizationTeacherQualificationDetailsRoute({
  params,
  searchParams,
}: PageProps) {
  const user = await getServerUser();
  const [{ teacherSlug }, returnParams] = await Promise.all([params, searchParams]);
  const route = `/organization/teacher-qualifications/${teacherSlug}`;

  if (!user) redirect(`/login?redirect=${encodeURIComponent(route)}`);
  if (user.user_type !== "organization") redirect("/profile");

  return (
    <OrganizationTeacherQualificationDetailsPage
      teacherSlug={teacherSlug}
      returnParams={returnParams}
    />
  );
}
