import { notFound, redirect } from "next/navigation";
import { getTeacherDashboard } from "@/src/features/teacher/api/getTeacherDashboard";
import { getServerUser } from "@/src/features/auth/session.server";
import { getStudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import { CoursePreview, type PreviewPath } from "./CoursePreview";
import StudentCourseLearningPage from "./StudentCourseLearningPage";
import StudentCourseStagePage from "./StudentCourseStagePage";
import StudentCourseLessonPage from "./StudentCourseLessonPage";
import CourseFinalAssessmentPage from "./CourseFinalAssessmentPage";

export type PreviewRouteProps = { params: Promise<{ slug: string; path?: string[] }> };

export default async function CoursePreviewPage({ params, viewer }: PreviewRouteProps & { viewer: PreviewPath }) {
  const user = await getServerUser();
  if (!user) redirect("/login");
  if (user.user_type !== (viewer === "teacher" ? "instructor" : "organization")) redirect("/profile");

  const { slug, path = [] } = await params;
  if (viewer === "teacher") {
    const dashboard = await getTeacherDashboard();
    if (!dashboard?.courses.some(course => course.slug === slug)) notFound();
  }
  const data = await getStudentCourseLearningData(slug);
  if (!data) notFound();

  let page;
  if (!path.length) {
    page = <StudentCourseLearningPage {...data} />;
  } else if (path.length === 1 && path[0] === "final-assessment") {
    page = <CourseFinalAssessmentPage slug={slug} title={data.course.title} stages={data.stages} finalExam={data.course.final_exam ?? null} />;
  } else {
    const stage = data.stages.find(item => String(item.id) === path[1]);
    if (path[0] !== "stages" || !stage) notFound();
    if (path.length === 2) {
      page = <StudentCourseStagePage key={stage.id} {...data} stageId={stage.id} />;
    } else {
      const lesson = stage.lessons.find(item => String(item.id) === path[3]);
      if (path.length !== 4 || path[2] !== "lessons" || !lesson) notFound();
      page = <StudentCourseLessonPage key={lesson.id} {...data} stageId={stage.id} lessonId={lesson.id} />;
    }
  }
  return <CoursePreview path={viewer}>{page}</CoursePreview>;
}
