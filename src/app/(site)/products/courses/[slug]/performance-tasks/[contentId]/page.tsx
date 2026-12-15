import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { getServerUser } from "@/src/features/auth/session.server";
import { getStudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import CourseQuizContent from "@/src/features/products/components/quiz/CourseQuizContent";

type PageProps = {
  params: Promise<{ slug: string; contentId: string }>;
};

export const dynamic = "force-dynamic";

export default async function CourseStagePerformanceTaskPage({ params }: PageProps) {
  const { slug, contentId: contentIdParam } = await params;
  const user = await getServerUser();
  if (!user) redirect("/login");
  if (!["student", "organization", "instructor"].includes(user.user_type ?? "")) redirect("/profile");

  const contentId = Number(contentIdParam);
  if (!Number.isInteger(contentId) || contentId <= 0) notFound();

  const courseData = await getStudentCourseLearningData(slug);
  const stage = courseData?.stages.find((item) => item.id === contentId);
  if (!courseData || !stage?.exam || stage.exam.isLocked) notFound();

  return (
    <Suspense fallback={null}>
      <CourseQuizContent
        slug={slug}
        lessonId={contentId}
        quizTarget="stageExam"
        stageExamCategory="performance_task"
        courseTitle={courseData.course.title}
        isReview={stage.exam.isPassed}
      />
    </Suspense>
  );
}
