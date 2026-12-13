import { notFound, redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import { getStudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import StudentCourseStagePage from "@/src/features/products/components/learning/StudentCourseStagePage";

type PageProps = {
  params: Promise<{ slug: string; stageId: string }>;
};

export const dynamic = "force-dynamic";

export default async function StudentCourseStageRoute({ params }: PageProps) {
  const { slug, stageId: stageIdParam } = await params;
  const user = await getServerUser();

  if (!user) redirect("/login");
  if (user.user_type !== "student") redirect("/profile");

  const stageId = Number(stageIdParam);
  if (!Number.isInteger(stageId) || stageId <= 0) notFound();

  const pageData = await getStudentCourseLearningData(slug);
  if (!pageData || !pageData.stages.some((stage) => stage.id === stageId)) {
    notFound();
  }

  return <StudentCourseStagePage {...pageData} stageId={stageId} />;
}
