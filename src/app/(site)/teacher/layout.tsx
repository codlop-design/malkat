import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { getUserRole } from "@/src/features/auth/roles";
import { getServerUser } from "@/src/features/auth/session.server";
import TeacherShell from "@/src/features/teacher/components/TeacherShell";

export const dynamic = "force-dynamic";

export default async function TeacherLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const user = await getServerUser();

  if (!user) {
    redirect("/login");
  }

  if (getUserRole(user) !== "instructor") {
    redirect("/profile");
  }

  return <TeacherShell user={user}>{children}</TeacherShell>;
}
