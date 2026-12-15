"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Award, ArrowLeft } from "lucide-react";

import { getCourseFinalExamSummaryClient } from "@/src/features/products/api/getCourseFinalExamSummaryClient";

type CourseCertificateSectionProps = {
  slug: string;
  isAuthenticated: boolean;
  isStudent: boolean;
  isPurchased?: boolean;
};

export default function CourseCertificateSection({
  slug,
  isAuthenticated,
  isStudent,
  isPurchased = false,
}: CourseCertificateSectionProps) {
  const [result, setResult] = useState<{
    slug: string;
    passed: boolean;
  } | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !isStudent || !isPurchased) return;
    const controller = new AbortController();
    void getCourseFinalExamSummaryClient(slug, controller.signal).then((exam) => {
      if (!controller.signal.aborted) setResult({ slug, passed: exam?.is_passed === true && exam.needs_review !== true });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ slug, passed: false });
    });
    return () => controller.abort();
  }, [isAuthenticated, isStudent, isPurchased, slug]);

  if (!isAuthenticated || !isStudent || !isPurchased || result?.slug !== slug || !result.passed) return null;

  return <section className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#d7f0ec] bg-[#f3fbfa] px-5 py-5 sm:flex-row sm:items-center sm:justify-between md:px-6">
    <div className="flex items-start gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-white"><Award aria-hidden="true" className="size-5" /></span>
      <div>
        <h2 className="text-base font-bold text-black">اجتزت التقويم النهائي</h2>
        <p className="mt-1 text-sm leading-6 text-[#454545]">يمكنك مراجعة حالة الشهادة التي أرجعها الخادم.</p>
      </div>
    </div>
    <Link href={`/student/certificates/${encodeURIComponent(slug)}`} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-primary/90">
      عرض حالة الشهادة<ArrowLeft aria-hidden="true" className="size-4" />
    </Link>
  </section>;
}
