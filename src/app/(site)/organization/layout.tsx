import type { ReactNode } from "react";

import { getServerUser } from "@/src/features/auth/session.server";
import OrganizationNavigation from "@/src/features/organization/components/OrganizationNavigation";

export default async function OrganizationLayout({ children }: { children: ReactNode }) {
  const user = await getServerUser();
  // Each page handles its own access check and return URL.
  if (user?.user_type !== "organization") return children;

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F7FAF9] py-6 sm:py-8">
      <div className="container grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <OrganizationNavigation name={user.name} email={user.email} />
        <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>
      </div>
    </div>
  );
}
