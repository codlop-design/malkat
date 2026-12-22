import type { Metadata } from "next";
import { notFound } from "next/navigation";

import StudentCourseLessonPage from "@/src/features/products/components/learning/StudentCourseLessonPage";
import { getTeacherFoundationCourseStages } from "@/src/features/teacher/api/foundationServer";

export const metadata: Metadata = {
  title: "عرض الدرس - مسار التأسيس للمعلم",
};

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string; lessonId: string }>;
};

export default async function TeacherFoundationLessonPage({
  params,
}: PageProps) {
  const { slug, lessonId } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const parsedLessonId = Number(lessonId);

  if (!Number.isFinite(parsedLessonId) || parsedLessonId <= 0) {
    notFound();
  }

  const data = await getTeacherFoundationCourseStages(decodedSlug);
  if (!data) {
    notFound();
  }

  const stage = data.stages.find((item) =>
    item.lessons.some((lesson) => lesson.id === parsedLessonId),
  );
  if (!stage) {
    notFound();
  }

  return (
    <StudentCourseLessonPage
      course={data.course}
      stages={data.stages}
      stageId={stage.id}
      lessonId={parsedLessonId}
      mode="teacherFoundation"
    />
  );
}
