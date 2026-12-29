import type { Metadata } from "next";

import { getServerUser } from "@/src/features/auth/session.server";
import { getSettings } from "@/src/features/settings/api/getSettings";
import { getTeacherDashboard } from "@/src/features/teacher/api/getTeacherDashboard";
import { getTeacherQualification } from "@/src/features/teacher/api/qualificationServer";
import TeacherDashboardOverview from "@/src/features/teacher/components/TeacherDashboardOverview";

export const metadata: Metadata = {
  title: "لوحة المعلم",
};

export const dynamic = "force-dynamic";

export default async function TeacherDashboardPage() {
  const [user, summary, settings, qualification] = await Promise.all([
    getServerUser(),
    getTeacherDashboard(),
    getSettings(),
    getTeacherQualification(),
  ]);

  const hasSubmittedQualification = Boolean(
    qualification?.items?.some(
      (item) => Boolean(item.submitted_at) || Boolean(item.value) || Boolean(item.file_url),
    ),
  );

  return (
    <TeacherDashboardOverview
      summary={summary}
      teacherName={user?.name ?? "المعلم"}
      foundationTitle={settings?.teacher_foundation_title}
      hasSubmittedQualification={hasSubmittedQualification}
    />
  );
}
