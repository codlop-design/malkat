import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationTeacherFoundationCorrectionReviewPage from "@/src/features/organization/components/OrganizationTeacherFoundationCorrectionReviewPage";

export const dynamic = "force-dynamic";

export default async function OrganizationTeacherFoundationCorrectionReviewRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getServerUser();
  const [{ slug }, query] = await Promise.all([params, searchParams]);

  if (!user) {
    redirect(
      `/login?redirect=${encodeURIComponent(`/organization/teacher-foundation/corrections/${slug}`)}`,
    );
  }

  if (user.user_type !== "organization") {
    redirect("/profile");
  }

  const listParams = new URLSearchParams();
  for (const key of ["teacher_slug", "course_slug", "search", "status", "page"]) {
    const value = query[key];
    if (typeof value === "string" && value) listParams.set(key, value);
  }

  return (
    <OrganizationTeacherFoundationCorrectionReviewPage
      correctionSlug={slug}
      organizationName={user.name}
      listQuery={listParams.toString()}
    />
  );
}
