import { notFound, redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import { getStudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import StudentCourseLessonPage from "@/src/features/products/components/learning/StudentCourseLessonPage";

type PageProps = {
  params: Promise<{ slug: string; stageId: string; lessonId: string }>;
};

export const dynamic = "force-dynamic";

export default async function StudentCourseLessonRoute({ params }: PageProps) {
  const { slug, stageId: stageIdParam, lessonId: lessonIdParam } = await params;
  const user = await getServerUser();

  if (!user) redirect("/login");
  if (user.user_type !== "student") redirect("/profile");

  const stageId = Number(stageIdParam);
  const lessonId = Number(lessonIdParam);
  if (
    !Number.isInteger(stageId) ||
    stageId <= 0 ||
    !Number.isInteger(lessonId) ||
    lessonId <= 0
  ) {
    notFound();
  }

  const pageData = await getStudentCourseLearningData(slug);
  const stage = pageData?.stages.find((item) => item.id === stageId);
  const lesson = stage?.lessons.find((item) => item.id === lessonId);

  if (!pageData || !stage || !lesson) notFound();

  return (
    <StudentCourseLessonPage
      {...pageData}
      stageId={stageId}
      lessonId={lessonId}
    />
  );
}
