import Image from "next/image";
import type { CourseCertificate } from "@/src/features/products/data/courseStages";
import {
  buildCertificateStyles,
  formatCertificateCourseName,
} from "@/src/features/products/lib/courseCertificateDocument";

type CourseCertificateViewProps = {
  certificate: CourseCertificate;
  className?: string;
};

function formatIssueDate(certificate: CourseCertificate): string {
  const value = certificate.issuedAtHijri || certificate.issuedAt;
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("ar-EG", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(date);
}

export default function CourseCertificateView({
  certificate,
  className = "",
}: CourseCertificateViewProps) {
  const courseName = formatCertificateCourseName(certificate.courseName);
  const examResult = [
    certificate.grade?.trim(),
    certificate.score != null ? `${certificate.score}%` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className={`course-certificate-preview ${className}`} dir="rtl">
      <style>{buildCertificateStyles()}</style>
      <section className="certificate-frame" aria-label="شهادة إتمام البرنامج">
        <article className="certificate-inner">
          <span className="certificate-medal" aria-hidden="true">
            <Image src="/certificates/figma/certificate-medal.svg" alt="" width={25} height={25} />
          </span>
          <p className="certificate-brand">منصة ملكات لتأسيس كفايات الأطفال</p>
          <p className="certificate-subtitle">شهادة إتمام واجتياز معتمدة</p>
          <span className="certificate-divider" aria-hidden="true" />
          <p className="certificate-copy">تشهد إدارة منصة ملكات بأن الطالب</p>
          <p className="certificate-recipient">{certificate.userName}</p>
          <p className="certificate-copy certificate-completion">
            قد أتم بنجاح جميع مراحل ومتطلبات
          </p>
          <p className="certificate-course">{courseName}</p>
          <p className="certificate-result">
            {examResult
              ? `واجتاز التقويم النهائي بتقدير ${examResult}`
              : "وأتم متطلبات البرنامج التعليمي بنجاح"}
          </p>
          <footer className="certificate-meta">
            <div className="certificate-meta-item">
              <span className="certificate-meta-label">تاريخ الإصدار</span>
              <span>{formatIssueDate(certificate)}</span>
            </div>
            <span className="certificate-seal">
              <Image src="/certificates/figma/certificate-seal.svg" alt="" width={12} height={12} />
              معتمد رسميًا
            </span>
            <div className="certificate-meta-item">
              <span className="certificate-meta-label">رقم الشهادة</span>
              <span>{certificate.certificateNumber || "—"}</span>
            </div>
          </footer>
        </article>
      </section>
    </div>
  );
}

export { openCourseCertificatePrintWindow as printCourseCertificate } from "@/src/features/products/lib/courseCertificateDocument";
