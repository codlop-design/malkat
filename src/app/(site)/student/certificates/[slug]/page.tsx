import { notFound, redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import { getSettings } from "@/src/features/settings";
import { getStudentCertificateRecord, getOfficialCertificateServer } from "@/src/features/products/api/getStudentCertificateServer";
import { getStudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import StudentCertificateDetails from "@/src/features/products/components/certificates/StudentCertificateDetails";
import type { StudentCourseStagesSummaryApi } from "@/src/features/products/types/courseStagesApi";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export default async function StudentCertificateRoute({ params }: PageProps) {
  const { slug } = await params;
  const user = await getServerUser();
  if (!user) redirect("/login");
  if (user.user_type !== "student") redirect("/profile");

  const [courseData, record, settings] = await Promise.all([
    getStudentCourseLearningData(slug),
    getStudentCertificateRecord(slug),
    getSettings(),
  ]);
  if (record.kind === "unauthorized") redirect("/login");
  if (!courseData && record.kind !== "found") notFound();

  const fallbackCourse: StudentCourseStagesSummaryApi | null =
    record.kind === "found"
      ? {
          slug,
          title: record.certificate.course_title,
          overview: null,
          image: record.certificate.course_image,
          age_group: null,
          stages_count: record.certificate.total_stages,
          is_enrolled: true,
          progress_percentage: record.certificate.progress_percentage,
          completed_stages: record.certificate.completed_stages,
          total_stages: record.certificate.total_stages,
          current_stage: record.certificate.current_stage,
          current_stage_number: 0,
        }
      : null;

  const course = courseData?.course ?? fallbackCourse;
  if (!course) notFound();

  const official = record.kind === "found" && record.certificate.status === "issued"
    ? await getOfficialCertificateServer(slug)
    : null;
  if (official?.kind === "unauthorized") redirect("/login");

  return (
    <StudentCertificateDetails
      slug={slug}
      course={course}
      record={record}
      official={official}
      studentName={user.name}
      siteLogo={settings?.logo || "/logo.png"}
    />
  );
}
