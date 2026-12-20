import type { CourseCertificate } from "@/src/features/products/data/courseStages";
import type { OrganizationCertificate } from "../types/certificates";

export async function getOrganizationCertificatePreview(
  row: OrganizationCertificate,
  logoUrl?: string | null,
): Promise<CourseCertificate> {
  if (!row.student || !row.course_title || !row.issued_at) {
    throw new Error("بيانات الشهادة غير مكتملة للمعاينة.");
  }

  return {
    courseName: row.course_title,
    userName: row.student.name,
    certificateNumber: row.certificate_number,
    score: row.score,
    grade: row.grade,
    issuedAt: row.issued_at,
    issuedAtHijri: row.issued_at_hijri,
    logo: logoUrl || "/logo.png",
  };
}

