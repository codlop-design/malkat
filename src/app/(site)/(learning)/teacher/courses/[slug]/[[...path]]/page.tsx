import CoursePreviewPage, { type PreviewRouteProps } from "@/src/features/products/components/learning/CoursePreviewPage";

export default function TeacherCoursePage({ params }: PreviewRouteProps) {
  return <CoursePreviewPage params={params} viewer="teacher" />;
}
