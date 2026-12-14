import { notFound, redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import { getStudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import CourseFinalAssessmentPage from "@/src/features/products/components/learning/CourseFinalAssessmentPage";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export default async function CourseFinalAssessmentRoute({ params }: PageProps) {
  const { slug } = await params;
  const user = await getServerUser();
  if (!user) redirect("/login");
  if (user.user_type !== "student") redirect("/profile");

  const data = await getStudentCourseLearningData(slug);
  if (!data) notFound();

  return (
    <CourseFinalAssessmentPage
      slug={slug}
      title={data.course.title}
      stages={data.stages}
      finalExam={data.course.final_exam ?? null}
    />
  );
}
