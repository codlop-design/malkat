import type { Metadata } from "next";

import { getTeacherDashboard } from "@/src/features/teacher/api/getTeacherDashboard";
import { getTeacherReports } from "@/src/features/teacher/api/reportsServer";
import TeacherReportsView from "@/src/features/teacher/components/TeacherReportsView";

export const metadata: Metadata = {
  title: "تقارير المعلم",
};

export const dynamic = "force-dynamic";

export default async function TeacherReportsPage() {
  const [reports, dashboard] = await Promise.all([
    getTeacherReports(),
    getTeacherDashboard(),
  ]);

  return (
    <TeacherReportsView
      initialData={reports}
      availableCourses={dashboard?.courses ?? []}
      qualificationStatus={dashboard?.qualification_status ?? null}
      foundationSummary={dashboard?.foundation ?? null}
    />
  );
}
