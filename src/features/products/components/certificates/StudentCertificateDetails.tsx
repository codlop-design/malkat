import Image from "next/image";
import Link from "next/link";
import { Award, ChevronLeft, CircleHelp, LockKeyhole, TriangleAlert } from "lucide-react";

import StudentCertificateActions from "@/src/features/products/components/certificates/StudentCertificateActions";
import type { CertificateLookupResult, OfficialCertificateResult } from "@/src/features/products/api/getStudentCertificateServer";
import type { CourseCertificate } from "@/src/features/products/data/courseStages";
import type { StudentCourseStagesSummaryApi } from "@/src/features/products/types/courseStagesApi";

type Props = {
  slug: string;
  course: StudentCourseStagesSummaryApi;
  record: CertificateLookupResult;
  official: OfficialCertificateResult | null;
};

function issuedDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(date);
}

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
  const examResult = [
    certificate.grade?.trim(),
    certificate.score != null ? `${certificate.score}%` : null,
  ].filter(Boolean).join(" · ");

  return (
    <section className="rounded-3xl border-2 border-[#fdcf4d] bg-white p-3 sm:p-[34px]">
      <article className="flex min-h-[596px] flex-col items-center rounded-2xl border-2 border-[#00655c4d] bg-[#f6faf8] px-4 py-8 text-center sm:px-8 sm:py-12">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#00655c]">
          <Image
            src="/certificates/figma/certificate-medal.svg"
            alt=""
            width={32}
            height={32}
          />
        </span>

        <p className="mt-2 text-base font-semibold text-[#00655c] sm:text-xl">
          منصة ملكات لتأسيس كفايات الأطفال
        </p>
        <p className="mt-1 text-sm font-semibold text-[#765b00] sm:text-base">
          شهادة إتمام واجتياز معتمدة
        </p>
        <span className="my-6 h-1 w-24 rounded-full bg-[#fdcf4d]" aria-hidden="true" />

        <div className="flex w-full max-w-[672px] flex-col items-center">
          <p className="text-sm leading-7 text-[#3e4947] sm:text-base">
            تشهد إدارة منصة ملكات بأن الطالبة
          </p>
          <p className="mt-2 max-w-full break-words text-[28px] font-bold leading-tight text-[#00655c] sm:mt-3 sm:text-[40px]">
            {certificate.userName}
          </p>
          <p className="mt-4 text-sm leading-7 text-[#3e4947] sm:text-base">
            قد أتمت بنجاح جميع مراحل ومتطلبات
          </p>
          <p className="mt-1 max-w-full break-words text-lg font-bold leading-8 text-[#181d1c] sm:text-2xl">
            {certificate.courseName}
          </p>
          <p className="mt-2 text-[13px] leading-6 text-[#3e4947] sm:text-[15px]">
            {examResult
              ? `واجتازت التقويم النهائي بتقدير ${examResult}`
              : "وأتمت متطلبات البرنامج التعليمي بنجاح"}
          </p>
        </div>

        <div className="mt-auto w-full max-w-[672px] pt-6 sm:pt-7">
          <div className="grid grid-cols-1 items-center gap-5 border-t border-[#bdc9c6] pt-5 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
            <div className="flex flex-col items-center gap-1.5 text-center">
              <span className="text-xs font-semibold text-[#3e4947]">تاريخ الإصدار</span>
              <span className="text-[13px] text-[#181d1c]">{issuedDate(certificate.issuedAtHijri || certificate.issuedAt)}</span>
            </div>

            <span className="inline-flex h-[46px] min-w-[173px] items-center justify-center gap-2 rounded-xl bg-[#fdcf4d] px-5 text-sm font-semibold text-[#181d1c]">
              معتمد رسميًا
              <Image src="/certificates/figma/certificate-seal.svg" alt="" width={15} height={15} />
            </span>

            <div className="flex flex-col items-center gap-1.5 text-center">
              <span className="text-xs font-semibold text-[#3e4947]">رقم الشهادة</span>
              <span className="break-all text-[13px] text-[#181d1c]">{certificate.certificateNumber || "—"}</span>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}

export default function StudentCertificateDetails({ slug, course, record, official }: Props) {
  const courseHref = `/student/courses/${encodeURIComponent(slug)}`;
  const finalExam = course.final_exam;
  const recordIssued = record.kind === "found" && record.certificate.status === "issued";
  const officialCertificate = official?.kind === "found" ? official.data.certificate : null;

  let content: React.ReactNode;
  let actions: React.ReactNode = null;

  if (record.kind === "unauthorized" || official?.kind === "unauthorized") {
    content = <DetailState courseTitle={course.title} tone="failed" title="انتهت جلسة الدخول" message="سجّل الدخول مرة أخرى لعرض الشهادة." icon={<LockKeyhole className="size-8" />} />;
  } else if (record.kind === "forbidden" || official?.kind === "forbidden") {
    content = <DetailState courseTitle={course.title} tone="failed" title="لا تملك صلاحية عرض هذه الشهادة" message="يتحقق الخادم من ملكية الشهادة وصلاحية الحساب قبل عرض تفاصيلها." icon={<LockKeyhole className="size-8" />} />;
  } else if (record.kind === "error" || official?.kind === "error") {
    content = <DetailState courseTitle={course.title} tone="failed" title="تعذر تحميل حالة الشهادة" message="حدث خطأ أثناء الاتصال بالخادم. حاول تحديث الصفحة بعد قليل." icon={<TriangleAlert className="size-8" />} />;
  } else if (recordIssued && officialCertificate) {
    actions = <StudentCertificateActions slug={slug} certificate={officialCertificate} />;
    content = <IssuedCertificate certificate={officialCertificate} />;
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
