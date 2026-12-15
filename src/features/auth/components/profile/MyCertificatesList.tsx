"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Clock3, FileBadge, TriangleAlert } from "lucide-react";
import BookLoader from "@/src/components/BookLoader";
import { getStudentCertificates, type StudentCertificate } from "../../api/studentProfileClient";
import { getCourseFinalExamSummaryClient } from "@/src/features/products/api/getCourseFinalExamSummaryClient";

type FinalExamState = Awaited<ReturnType<typeof getCourseFinalExamSummaryClient>>;
type CertificateRow = {
  certificate: StudentCertificate;
  finalExam: FinalExamState;
};

export default function MyCertificatesList() {
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const requestKey = `${page}:${retry}`;
  const [result, setResult] = useState<{
    key: string;
    status: "ready" | "error";
    rows: CertificateRow[];
    pagination: { current_page: number; last_page: number; total: number };
    partialError: boolean;
  } | null>(null);
  const status = result?.key === requestKey ? result.status : "loading";
  const rows = result?.key === requestKey ? result.rows : [];
  const pagination = result?.key === requestKey ? result.pagination : { current_page: page, last_page: 1, total: 0 };
  const partialError = result?.key === requestKey && result.partialError;

  useEffect(() => {
    const controller = new AbortController();
    void getStudentCertificates(page, controller.signal).then(async (result) => {
      const exams = await Promise.all(result.data.map(async (certificate) => {
        if (certificate.status === "issued") return { certificate, finalExam: null, failed: false };
        try {
          const finalExam = await getCourseFinalExamSummaryClient(certificate.course_slug, controller.signal);
          return { certificate, finalExam, failed: false };
        } catch {
          return { certificate, finalExam: null, failed: true };
        }
      }));
      if (controller.signal.aborted) return;

      const attempted = exams.filter(({ certificate, finalExam }) =>
        certificate.status === "issued" || Boolean(finalExam && (
          finalExam.is_passed || finalExam.needs_review || finalExam.status != null
        )),
      );
      setResult({
        key: requestKey,
        status: "ready",
        rows: attempted.map(({ certificate, finalExam }) => ({ certificate, finalExam })),
        partialError: exams.some((item) => item.failed),
        pagination: result.pagination,
      });
    }).catch(() => {
      if (!controller.signal.aborted) {
        setResult({ key: requestKey, status: "error", rows: [], partialError: false, pagination: { current_page: page, last_page: 1, total: 0 } });
      }
    });
    return () => controller.abort();
  }, [page, requestKey]);

  return <section aria-labelledby="student-certificates-title" dir="rtl">
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 id="student-certificates-title" className="profile-section-title !mb-0">الشهادات</h1>
    </div>

    {status === "loading" ? <div className="profile-empty"><BookLoader label="جارٍ تحميل الشهادات والتحقق من نتائج التقويم النهائي…" /></div> : null}
    {status === "error" ? <div role="alert" className="profile-empty"><p>تعذر تحميل الشهادات.</p><button type="button" className="mt-3 text-[#00655c] underline" onClick={() => setRetry((value) => value + 1)}>إعادة المحاولة</button></div> : null}
    {status === "ready" && partialError ? <p role="status" className="mb-4 rounded-xl border border-[#ead4a9] bg-[#fff9ec] p-3 text-sm leading-6 text-[#755313]">تعذر جلب نتيجة التقويم لبعض المساقات؛ لم نعرضها كمساقات مختبرة.</p> : null}

    {status === "ready" && rows.length > 0 ? <div className="profile-certificate-grid">
      {rows.map(({ certificate, finalExam }) => {
        const issued = certificate.status === "issued";
        const passedButNotIssued = !issued && finalExam?.is_passed === true && finalExam.needs_review !== true;
        const underReview = !issued && finalExam?.needs_review === true;
        const badge = issued
          ? certificate.status_label
          : underReview
            ? "قيد المراجعة"
            : passedButNotIssued
              ? "اجتاز التقويم · لم تُصدر شهادة"
              : finalExam?.status_label || "لم يجتز التقويم النهائي";
        const Icon = issued ? Award : underReview ? Clock3 : passedButNotIssued ? FileBadge : TriangleAlert;
        const actionLabel = issued ? "عرض" : underReview ? "قيد المتابعة" : passedButNotIssued ? "متابعة" : "عرض الحالة";
        const certificateInfo = issued
          ? [certificate.issued_at_hijri || certificate.issued_at, certificate.certificate_number].filter(Boolean).join(" • ")
          : underReview
            ? "تتحدد حالة الشهادة بعد اعتماد نتيجة التقويم النهائي"
            : passedButNotIssued
              ? "اجتزت التقويم؛ لم يؤكد الـAPI أهلية إصدار الشهادة"
              : finalExam?.feedback || finalExam?.status_label || "نتيجة التقويم لا تؤكد اجتياز الطالب";

        return <article key={certificate.course_slug} className={`profile-certificate-card ${issued ? "is-issued" : ""}`}>
          <span className={`profile-certificate-symbol ${issued || passedButNotIssued ? "" : "is-pending"}`}>
            <Icon aria-hidden="true" className="size-[18px]" />
          </span>
          <div className="profile-certificate-details min-w-0 flex-1">
            <div className="profile-certificate-heading">
              <span className={`profile-status ${issued || passedButNotIssued ? "is-passed" : underReview ? "is-pending" : "is-failed"}`}>{badge}</span>
              <h2 className="min-w-0 truncate text-lg font-semibold" dir="rtl">{certificate.course_title}</h2>
            </div>
            <p className="profile-certificate-meta" dir="auto">{certificateInfo}</p>
          </div>
          <Link
            className={`profile-certificate-action ${issued ? "" : "is-outline"}`}
            href={`/student/certificates/${encodeURIComponent(certificate.course_slug)}`}
            aria-label={`${issued ? "عرض الشهادة" : "عرض حالة الشهادة"}: ${certificate.course_title}`}
          >
            {actionLabel}
          </Link>
        </article>;
      })}
    </div> : null}

    {status === "ready" && rows.length === 0 ? <div className="profile-empty">
      {pagination.total === 0 ? "لم تؤدِّ أي تقويم نهائي حتى الآن." : "لا توجد تقويمات نهائية مسجلة في هذه الصفحة."}
    </div> : null}
    {status === "ready" && pagination.last_page > 1 ? <nav aria-label="صفحات النتائج" className="mt-6 flex items-center justify-center gap-4">
      <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">السابق</button>
      <span>{page} / {pagination.last_page}</span>
      <button type="button" disabled={page >= pagination.last_page} onClick={() => setPage((value) => value + 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">التالي</button>
    </nav> : null}
  </section>;
}
