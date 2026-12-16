import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { getServerUser } from "@/src/features/auth/session.server";
import { getStudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import CourseQuizContent from "@/src/features/products/components/quiz/CourseQuizContent";

type PageProps = {
  searchParams: Promise<{ quizId?: string }>;
  params: Promise<{ slug: string; contentId: string }>;
};

export const dynamic = "force-dynamic";

export default async function CourseStagePerformanceTaskPage({ params, searchParams }: PageProps) {
  const query = await searchParams;
  const { slug, contentId: contentIdParam } = await params;
  const user = await getServerUser();
  if (!user) redirect("/login");
  if (!["student", "organization", "instructor"].includes(user.user_type ?? "")) redirect("/profile");

  const contentId = Number(contentIdParam);
  if (!Number.isInteger(contentId) || contentId <= 0) notFound();

  const courseData = await getStudentCourseLearningData(slug);
  const stage = courseData?.stages.find((item) => item.id === contentId);
  const exam = stage?.stageExams.find(item => query.quizId
    ? item.id === Number(query.quizId)
    : item.categories.includes("performance_task"));
  if (!courseData || !exam || exam.isLocked) notFound();

  return (
    <Suspense fallback={null}>
      <CourseQuizContent
        slug={slug}
        lessonId={contentId}
        quizTarget="stageExam"
        contentQuizId={exam.id}
        courseTitle={courseData.course.title}
        isReview={exam.isPassed}
      />
    </Suspense>
  );
}
