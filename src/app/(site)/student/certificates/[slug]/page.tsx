import { notFound, redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import { getStudentCertificateRecord, getOfficialCertificateServer } from "@/src/features/products/api/getStudentCertificateServer";
import { getStudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import StudentCertificateDetails from "@/src/features/products/components/certificates/StudentCertificateDetails";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export default async function StudentCertificateRoute({ params }: PageProps) {
  const { slug } = await params;
  const user = await getServerUser();
  if (!user) redirect("/login");
  if (user.user_type !== "student") redirect("/profile");

  const [courseData, record] = await Promise.all([
    getStudentCourseLearningData(slug),
    getStudentCertificateRecord(slug),
  ]);
  if (!courseData) notFound();
  if (record.kind === "unauthorized") redirect("/login");

  const official = record.kind === "found" && record.certificate.status === "issued"
    ? await getOfficialCertificateServer(slug)
    : null;
  if (official?.kind === "unauthorized") redirect("/login");

  return <StudentCertificateDetails slug={slug} course={courseData.course} record={record} official={official} />;
}
