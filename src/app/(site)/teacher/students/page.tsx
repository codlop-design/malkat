import type { Metadata } from "next";

import { getTeacherDashboard } from "@/src/features/teacher/api/getTeacherDashboard";
import { getTeacherStudents } from "@/src/features/teacher/api/studentsServer";
import TeacherStudentsView from "@/src/features/teacher/components/TeacherStudentsView";

export const metadata: Metadata = {
  title: "طلاب المعلم",
};

export const dynamic = "force-dynamic";

export default async function TeacherStudentsPage() {
  const [studentsData, dashboard] = await Promise.all([
    getTeacherStudents({ page: 1 }),
    getTeacherDashboard(),
  ]);

  return (
    <TeacherStudentsView
      initialData={studentsData}
      availableCourses={dashboard?.courses ?? []}
      qualificationStatus={dashboard?.qualification_status ?? null}
      foundationSummary={dashboard?.foundation ?? null}
    />
  );
}
