import type { Metadata } from "next";

import { getSettings } from "@/src/features/settings/api/getSettings";
import { getTeacherFoundation } from "@/src/features/teacher/api/foundationServer";
import { getTeacherQualification } from "@/src/features/teacher/api/qualificationServer";
import TeacherQualificationStepper from "@/src/features/teacher/components/TeacherQualificationStepper";

export const metadata: Metadata = {
  title: "مسار تأهيل المعلم",
};

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ step?: string }>;
};

export default async function TeacherQualificationPage({
  searchParams,
}: PageProps) {
  const query = await searchParams;
  const [qualification, foundation, settings] = await Promise.all([
    getTeacherQualification(),
    getTeacherFoundation(),
    getSettings(),
  ]);

  const isStep1Accepted =
    qualification?.status === "accepted" ||
    qualification?.status === "approved";

  let initialStep: 1 | 2 = isStep1Accepted && !foundation.data?.is_fully_activated ? 2 : 1;
  if (query.step === "1") initialStep = 1;
  if (query.step === "2") initialStep = 2;

  return (
    <TeacherQualificationStepper
      initialStep={initialStep}
      qualification={qualification}
      foundation={foundation}
      foundationTitle={settings?.teacher_foundation_title}
    />
  );
}
