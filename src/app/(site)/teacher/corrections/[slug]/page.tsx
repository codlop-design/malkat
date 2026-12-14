import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getTeacherCorrectionDetail } from "@/src/features/teacher/api/correctionsServer";
import { getTeacherDashboard } from "@/src/features/teacher/api/getTeacherDashboard";
import TeacherCorrectionDetailView from "@/src/features/teacher/components/TeacherCorrectionDetailView";

export const metadata: Metadata = {
  title: "تفاصيل التصحيح",
};

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function TeacherCorrectionDetailPage({
  params,
}: PageProps) {
  const { slug } = await params;
  const [item, dashboard] = await Promise.all([
    getTeacherCorrectionDetail(slug),
    getTeacherDashboard(),
  ]);

  if (!item) {
    notFound();
  }

  return (
    <TeacherCorrectionDetailView
      item={item}
      qualificationStatus={dashboard?.qualification_status ?? null}
    />
  );
}
