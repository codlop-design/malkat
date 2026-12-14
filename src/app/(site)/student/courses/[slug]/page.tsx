import { notFound, redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";
import { getStudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import StudentCourseLearningPage from "@/src/features/products/components/learning/StudentCourseLearningPage";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export default async function StudentCoursePage({ params }: PageProps) {
  const { slug } = await params;
  const user = await getServerUser();

  if (!user) redirect("/login");
  if (user.user_type !== "student") redirect("/profile");

  const pageData = await getStudentCourseLearningData(slug);
  if (!pageData) notFound();

  return <StudentCourseLearningPage {...pageData} />;
}
