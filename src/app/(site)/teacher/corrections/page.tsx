import type { Metadata } from "next";

import { getTeacherCorrections } from "@/src/features/teacher/api/correctionsServer";
import { getTeacherDashboard } from "@/src/features/teacher/api/getTeacherDashboard";
import TeacherCorrectionsView from "@/src/features/teacher/components/TeacherCorrectionsView";

export const metadata: Metadata = {
  title: "مراجعة التسليمات والتصحيح",
};

export const dynamic = "force-dynamic";

export default async function TeacherCorrectionsPage() {
  const [correctionsData, dashboard] = await Promise.all([
    getTeacherCorrections({ page: 1 }),
    getTeacherDashboard(),
  ]);

  return (
    <TeacherCorrectionsView
      initialData={correctionsData}
      qualificationStatus={dashboard?.qualification_status ?? null}
      foundationSummary={dashboard?.foundation ?? null}
    />
  );
}
