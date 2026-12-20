import Image from "next/image";
import Link from "next/link";
import { Award, ChevronLeft, CircleHelp, LockKeyhole, TriangleAlert } from "lucide-react";

import StudentCertificateActions from "@/src/features/products/components/certificates/StudentCertificateActions";
import CourseCertificateView from "@/src/features/products/components/detail/CourseCertificateView";
import type { CertificateLookupResult, OfficialCertificateResult } from "@/src/features/products/api/getStudentCertificateServer";
import type { CourseCertificate } from "@/src/features/products/data/courseStages";
import type { StudentCourseStagesSummaryApi } from "@/src/features/products/types/courseStagesApi";

type Props = {
  slug: string;
  course: StudentCourseStagesSummaryApi;
  record: CertificateLookupResult;
  official: OfficialCertificateResult | null;
  studentName?: string;
  siteLogo?: string;
};

function DetailState({
  tone,
  title,
  message,
  icon,
  courseTitle,
}: {
  tone: "pending" | "failed" | "neutral";
  title: string;
  message: string;
  icon: React.ReactNode;
  courseTitle: string;
}) {
  const color = tone === "pending"
    ? "border-[#f0d7af] bg-[#fff8ed] text-[#875516]"
    : tone === "failed"
      ? "border-[#ecc9c6] bg-[#fff5f4] text-[#993a35]"
      : "border-[#d4e2dc] bg-[#f2f8f5] text-[#00655c]";

  return (
    <section className="mx-auto flex min-h-[410px] w-full max-w-3xl flex-col items-center justify-center rounded-2xl border border-[#d2dfd9] bg-white px-5 py-12 text-center shadow-[0_12px_40px_rgba(21,62,49,0.05)] sm:px-10">
      <span className={`flex size-20 items-center justify-center rounded-full ${color}`}>
        {icon}
      </span>
      <h1 className="mt-6 text-xl font-bold text-[#1b2420] sm:text-2xl">{title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-[#596761]">{message}</p>
      <div className="mt-6 w-full max-w-md rounded-xl border border-[#d8e3de] bg-[#f7faf8] p-4 text-right">
        <p className="text-xs text-[#6d7c75]">المساق</p>
        <p className="mt-1 break-words text-sm font-semibold text-[#202824]">{courseTitle}</p>
      </div>
    </section>
  );
}

function IssuedCertificate({ certificate }: { certificate: CourseCertificate }) {
  return <CourseCertificateView certificate={certificate} />;
}

export default function StudentCertificateDetails({
  slug,
  course,
  record,
  official,
  studentName = "",
  siteLogo = "/logo.png",
}: Props) {
  const courseHref = `/student/courses/${encodeURIComponent(slug)}`;
  const finalExam = course.final_exam;
  const recordIssued = record.kind === "found" && record.certificate.status === "issued";
  const officialCertificate = official?.kind === "found" ? official.data.certificate : null;
  const issuedCertificate: CourseCertificate | null =
    officialCertificate ??
    (recordIssued && record.certificate.issued_at
      ? {
          courseName: record.certificate.course_title,
          userName: studentName,
          certificateNumber: record.certificate.certificate_number,
          score: record.certificate.score,
          grade: record.certificate.grade,
          issuedAt: record.certificate.issued_at,
          issuedAtHijri: record.certificate.issued_at_hijri,
          logo: siteLogo,
        }
      : null);

  let content: React.ReactNode;
  let actions: React.ReactNode = null;

  if (record.kind === "unauthorized" || official?.kind === "unauthorized") {
    content = <DetailState courseTitle={course.title} tone="failed" title="انتهت جلسة الدخول" message="سجّل الدخول مرة أخرى لعرض الشهادة." icon={<LockKeyhole className="size-8" />} />;
  } else if (record.kind === "forbidden" || official?.kind === "forbidden") {
    content = <DetailState courseTitle={course.title} tone="failed" title="لا تملك صلاحية عرض هذه الشهادة" message="يتحقق الخادم من ملكية الشهادة وصلاحية الحساب قبل عرض تفاصيلها." icon={<LockKeyhole className="size-8" />} />;
  } else if (record.kind === "error" || official?.kind === "error") {
    content = <DetailState courseTitle={course.title} tone="failed" title="تعذر تحميل حالة الشهادة" message="حدث خطأ أثناء الاتصال بالخادم. حاول تحديث الصفحة بعد قليل." icon={<TriangleAlert className="size-8" />} />;
  } else if (recordIssued && issuedCertificate) {
    actions = <StudentCertificateActions slug={slug} certificate={issuedCertificate} />;
    content = <IssuedCertificate certificate={issuedCertificate} />;
  } else if (recordIssued) {
    content = <DetailState courseTitle={course.title} tone="failed" title="تعذر تحميل بيانات الشهادة الصادرة" message={official?.kind === "not-found" ? "ظهرت الشهادة ضمن قائمة شهاداتك، لكن خدمة تفاصيلها لم تجدها." : official?.kind === "unavailable" ? official.message || "لم تُرجع خدمة التفاصيل بيانات الشهادة." : "أكدت قائمة شهاداتك وجود شهادة، لكن خدمة تفاصيلها لم تُرجع بياناتها. أعد المحاولة لاحقًا."} icon={<TriangleAlert className="size-8" />} />;
  } else if (finalExam?.needs_review) {
    const completionPercentage = record.kind === "found"
      ? record.certificate.progress_percentage
      : course.progress_percentage;
    content = <DetailState courseTitle={course.title} tone="pending" title="التقويم النهائي قيد المراجعة" message={finalExam.feedback || `اكتمل المساق بنسبة ${completionPercentage}%. يجري المعلم مراجعة إجابات التقويم النهائي، وستتحدد حالة الشهادة بعد اعتماد النتيجة.`} icon={<Image src="/certificates/figma/pending-hourglass.svg" alt="" width={32} height={32} />} />;
  } else if (finalExam?.is_passed) {
    content = <DetailState courseTitle={course.title} tone="neutral" title="لا توجد شهادة صادرة لهذا المساق حتى الآن" message="اجتزت التقويم النهائي، لكن لم تُصدر شهادة لهذا المساق في سجل شهاداتك حتى الآن." icon={<Award className="size-8" />} />;
  } else if (finalExam && finalExam.status != null) {
    content = <DetailState courseTitle={course.title} tone="failed" title="لم يجتز الطالب التقويم النهائي" message={finalExam.status_label || finalExam.feedback || "لا توجد شهادة مستحقة لهذا المساق وفق نتيجة التقويم الحالية."} icon={<TriangleAlert className="size-8" />} />;
  } else if (record.kind === "not-found") {
    content = <DetailState courseTitle={course.title} tone="neutral" title="لا يوجد سجل شهادة لهذا المساق" message="لم يرجع الخادم سجلًا للشهادة لهذا المساق. لا نعتبر غياب السجل دليلًا على أن الشهادة قيد الإصدار." icon={<CircleHelp className="size-8" />} />;
  } else if (official?.kind === "unavailable") {
    content = <DetailState courseTitle={course.title} tone="neutral" title="بيانات الشهادة غير متاحة" message={official.message || "لم يؤكد الخادم وجود شهادة صادرة لهذا المساق."} icon={<Award className="size-8" />} />;
  } else {
    content = <DetailState courseTitle={course.title} tone="neutral" title="لم يظهر اجتياز التقويم النهائي" message={finalExam?.locked_message || "تظهر حالة الشهادة بعد أداء التقويم النهائي واعتماد نتيجته."} icon={<CircleHelp className="size-8" />} />;
  }

  return (
    <div className="min-h-screen bg-[#fafafa] pb-10" dir="rtl">
      <main className="mx-auto w-full max-w-[1440px] px-4 pb-8 pt-7 sm:px-7 lg:px-10 xl:px-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="مسار التنقل" className="flex min-w-0 items-center gap-1 text-xs text-[#3e4947]">
            <Link href={courseHref} className="max-w-[min(65vw,320px)] truncate hover:text-[#00655c]">{course.title}</Link>
            <ChevronLeft aria-hidden="true" className="size-4 shrink-0" />
            <span className="shrink-0 font-semibold text-[#00655c]">الشهادة</span>
          </nav>
          {actions}
        </div>

        <div className="mt-7">{content}</div>
      </main>
    </div>
  );
}
