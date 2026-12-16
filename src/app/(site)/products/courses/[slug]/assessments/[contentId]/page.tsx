import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { getServerUser } from "@/src/features/auth/session.server";
import { getStudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import CourseQuizContent from "@/src/features/products/components/quiz/CourseQuizContent";

type PageProps = {
  params: Promise<{ slug: string; contentId: string }>;
  searchParams: Promise<{ kind?: string; quizId?: string }>;
};

export const dynamic = "force-dynamic";

export default async function CourseContentQuizPage({ params, searchParams }: PageProps) {
  const [{ slug, contentId: contentIdParam }, query] = await Promise.all([params, searchParams]);
  const user = await getServerUser();
  if (!user) redirect("/login");
  if (!["student", "organization", "instructor"].includes(user.user_type ?? "")) redirect("/profile");

  const contentId = Number(contentIdParam);
  if (!Number.isInteger(contentId) || contentId <= 0) notFound();

  const courseData = await getStudentCourseLearningData(slug);
  const stage = courseData?.stages.find((item) => item.id === contentId);
  const exam = stage?.stageExams.find(item => query.quizId
    ? item.id === Number(query.quizId)
    : item.categories.includes("assessment"));
  const contentQuizId = query.kind === "content" ? Number(query.quizId) : null;
  const contentQuiz = contentQuizId != null
    ? stage?.contentExams.find((item) => item.id === contentQuizId)
    : null;
  if (!courseData || !stage) notFound();
  if (contentQuizId != null ? !contentQuiz || contentQuiz.isLocked : !exam || exam.isLocked) notFound();

  return (
    <Suspense fallback={null}>
      <CourseQuizContent
        slug={slug}
        lessonId={contentId}
        quizTarget={contentQuiz ? "content" : "stageExam"}
        contentQuizId={contentQuiz?.id ?? exam?.id}
        courseTitle={courseData.course.title}
        isReview={contentQuiz?.isPassed ?? exam?.isPassed ?? false}
      />
    </Suspense>
  );
}
