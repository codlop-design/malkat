import type { Metadata } from "next";

import { getTeacherQualification } from "@/src/features/teacher/api/qualificationServer";
import TeacherQualificationView from "@/src/features/teacher/components/TeacherQualificationView";

export const metadata: Metadata = {
  title: "مسار تأهيل المعلم",
};

export const dynamic = "force-dynamic";

export default async function TeacherQualificationPage() {
  const qualification = await getTeacherQualification();

  return <TeacherQualificationView initialData={qualification} />;
}
