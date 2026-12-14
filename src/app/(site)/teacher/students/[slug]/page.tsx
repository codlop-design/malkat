import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getTeacherDashboard } from "@/src/features/teacher/api/getTeacherDashboard";
import { getTeacherStudentDetail } from "@/src/features/teacher/api/studentsServer";
import TeacherStudentDetailView from "@/src/features/teacher/components/TeacherStudentDetailView";

export const metadata: Metadata = {
  title: "متابعة الطالب",
};

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function TeacherStudentDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [student, dashboard] = await Promise.all([
    getTeacherStudentDetail(slug),
    getTeacherDashboard(),
  ]);

  if (!student) {
    notFound();
  }

  return (
    <TeacherStudentDetailView
      student={student}
      availableCourses={dashboard?.courses ?? []}
      qualificationStatus={dashboard?.qualification_status ?? null}
    />
  );
}
