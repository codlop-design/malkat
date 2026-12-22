import type { Metadata } from "next";

import type { StageExamCategory } from "@/src/features/products/api/getCourseQuizClient";
import type { FoundationQuizTarget } from "@/src/features/teacher/api/foundationClient";
import TeacherFoundationQuizView from "@/src/features/teacher/components/TeacherFoundationQuizView";

export const metadata: Metadata = {
  title: "اختبار مسار التأسيس للمعلم",
};

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    target?: string;
    id?: string;
    quizId?: string;
    category?: string;
  }>;
};

function parseTarget(value?: string): FoundationQuizTarget {
  if (
    value === "content" ||
    value === "stageExam" ||
    value === "finalExam"
  ) {
    return value;
  }
  return "lesson";
}

function parseCategory(value?: string): StageExamCategory | undefined {
  if (value === "assessment" || value === "performance_task") {
    return value;
  }
  return undefined;
}

export default async function TeacherFoundationQuizPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const decodedSlug = decodeURIComponent(slug);

  const target = parseTarget(query.target);
  const id = Number(query.id ?? 0);
  const quizId = query.quizId ? Number(query.quizId) : undefined;
  const category = parseCategory(query.category);

  return (
    <TeacherFoundationQuizView
      slug={decodedSlug}
      target={target}
      id={Number.isFinite(id) ? id : 0}
      quizId={quizId != null && Number.isFinite(quizId) ? quizId : undefined}
      category={category}
    />
  );
}
