import StudentProgramsPage from "@/src/features/student/components/StudentProgramsPage";
import { getEnrolledStudentCourses } from "@/src/features/student/api/getEnrolledStudentCourses";

export default async function StudentProgramsRoute() {
  const result = await getEnrolledStudentCourses();

  return (
    <StudentProgramsPage
      programs={result?.items ?? []}
      hasLoadError={result === null}
    />
  );
}
