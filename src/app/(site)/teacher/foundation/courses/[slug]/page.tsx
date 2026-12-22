import type { Metadata } from "next";

import { getTeacherFoundationCourseStages } from "@/src/features/teacher/api/foundationServer";
import TeacherFoundationCourseView from "@/src/features/teacher/components/TeacherFoundationCourseView";

export const metadata: Metadata = {
  title: "مراحل البرنامج التأهيلي للمعلم",
};

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function TeacherFoundationCoursePage({
  params,
}: PageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const data = await getTeacherFoundationCourseStages(decodedSlug);

  return <TeacherFoundationCourseView slug={decodedSlug} data={data} />;
}
