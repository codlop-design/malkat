import type { Metadata } from "next";

import { getTeacherCourses } from "@/src/features/teacher/api/coursesServer";
import TeacherCoursesView from "@/src/features/teacher/components/TeacherCoursesView";

export const metadata: Metadata = {
  title: "برامج المعلم",
};

export const dynamic = "force-dynamic";

export default async function TeacherCoursesPage() {
  const courses = await getTeacherCourses();

  return <TeacherCoursesView courses={courses} />;
}
