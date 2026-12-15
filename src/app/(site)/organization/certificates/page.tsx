import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationCertificatesPage from "@/src/features/organization/components/OrganizationCertificatesPage";

export const dynamic = "force-dynamic";

export default async function OrganizationCertificatesRoute() {
  const user = await getServerUser();

  if (!user) redirect("/login?redirect=%2Forganization%2Fcertificates");
  if (user.user_type !== "organization") redirect("/profile");

  return <OrganizationCertificatesPage organizationName={user.name} />;
}
