import type { Metadata } from "next";

import { getServerUser } from "@/src/features/auth/session.server";
import { getTeacherDashboard } from "@/src/features/teacher/api/getTeacherDashboard";
import TeacherDashboardOverview from "@/src/features/teacher/components/TeacherDashboardOverview";

export const metadata: Metadata = {
  title: "لوحة المعلم",
};

export const dynamic = "force-dynamic";

export default async function TeacherDashboardPage() {
  const [user, summary] = await Promise.all([
    getServerUser(),
    getTeacherDashboard(),
  ]);

  return (
    <TeacherDashboardOverview
      summary={summary}
      teacherName={user?.name ?? "المعلم"}
    />
  );
}
