"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getStudentAssessments, getStudentCertificates, type StudentAssessment, type StudentCertificate } from "../../api/studentProfileClient";
import { getCourseCertificateClient } from "@/src/features/products/api/getCourseCertificateClient";
import CourseCertificateView from "@/src/features/products/components/detail/CourseCertificateView";
import type { CourseCertificate } from "@/src/features/products/data/courseStages";
import { toast } from "sonner";

type Props = { tab: "certificates" | "assessments" };
export default function StudentRecordsTab({ tab }: Props) {
  const [certificates, setCertificates] = useState<StudentCertificate[]>([]);
  const [assessments, setAssessments] = useState<StudentAssessment[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const [preview, setPreview] = useState<CourseCertificate | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        if (tab === "certificates") {
          const result = await getStudentCertificates(page, controller.signal);
          if (controller.signal.aborted) return;
          setCertificates(result.data); setPagination(result.pagination);
        } else {
          const result = await getStudentAssessments(page, controller.signal);
          if (controller.signal.aborted) return;
          setAssessments(result.data); setPagination(result.pagination);
        }
        setStatus("ready");
      } catch { if (!controller.signal.aborted) setStatus("error"); }
    }
    void load();
    return () => controller.abort();
  }, [tab, page, retry]);
  async function openCertificate(slug: string) {
    setOpening(slug);
    try {
      const result = await getCourseCertificateClient(slug);
      if (result?.earned && result.certificate) setPreview(result.certificate);
      else toast.error(result?.message || "الشهادة غير متاحة حاليًا");
    } catch { toast.error("تعذر تحميل الشهادة"); }
    finally { setOpening(null); }
  }
  const title = tab === "certificates" ? "الشهادات" : "التقويمات";
  return <div>
    <div className="mb-6 flex items-center justify-between gap-4"><h1 className="profile-section-title !mb-0">{title}</h1>{status === "ready" && <span className="text-sm text-[#3e4947]">{pagination.total}</span>}</div>
    {status === "loading" ? <div className="profile-empty" role="status">جارٍ التحميل…</div> : status === "error" ? <div className="profile-empty" role="alert"><p>تعذر تحميل {title}</p><button type="button" onClick={() => { setStatus("loading"); setRetry(value => value + 1); }}>إعادة المحاولة</button></div> : tab === "certificates" ? certificates.length ? <div className="profile-certificate-grid">{certificates.map(item => <article key={item.course_slug} className="profile-certificate-card">
      <span className={`profile-certificate-symbol ${item.status === "pending" ? "is-pending" : ""}`}><img src="/profile/certificates.svg" alt="" /></span>
      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{item.course_title}</h2><span className={`profile-status ${item.status === "issued" ? "is-passed" : "is-pending"}`}>{item.status_label}</span></div><p className="mt-2 break-words text-sm text-[#3e4947]">{item.status === "issued" ? [item.issued_at_hijri, item.certificate_number].filter(Boolean).join(" • ") : item.current_stage || "بانتظار إصدار الشهادة"}</p></div>
      {item.status === "issued" ? <button type="button" disabled={opening !== null} className="profile-certificate-action" onClick={() => void openCertificate(item.course_slug)}>{opening === item.course_slug ? "تحميل…" : "عرض"}</button> : <Link className="profile-certificate-action is-outline" href={`/products/courses/${encodeURIComponent(item.course_slug)}`}>قيد المتابعة</Link>}
    </article>)}</div> : <div className="profile-empty">لا توجد شهادات حاليًا</div> : <div className="profile-table-scroll"><table className="profile-assessments"><thead><tr>{["التقويم", "البرنامج", "الدرجة", "الحالة", "الإجراء"].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{assessments.length ? assessments.map(item => <tr key={item.slug}><td className="font-semibold">{item.quiz_title || "—"}</td><td>{item.course_title || "—"}</td><td className={item.status === "failed" ? "text-red-700" : "text-[#00655c]"}>{item.score === null ? "—" : `${item.score}%`}</td><td><span className={`profile-status is-${item.status}`}>{item.status_label}</span></td><td>{item.course_slug ? <Link className="profile-assessment-action" href={`/products/courses/${encodeURIComponent(item.course_slug)}`}>{item.can_retry ? "إعادة المحاولة" : item.can_review ? "عرض البرنامج والتقويم" : "متابعة البرنامج"}</Link> : "—"}</td></tr>) : <tr><td colSpan={5}><div className="profile-empty">لا توجد تقويمات حاليًا</div></td></tr>}</tbody></table></div>}
    {status === "ready" && pagination.last_page > 1 && <nav aria-label="صفحات النتائج" className="mt-6 flex items-center justify-center gap-4"><button type="button" disabled={page <= 1} onClick={() => { setStatus("loading"); setPage(value => value - 1); }} className="rounded-lg border px-4 py-2 disabled:opacity-40">السابق</button><span>{page} / {pagination.last_page}</span><button type="button" disabled={page >= pagination.last_page} onClick={() => { setStatus("loading"); setPage(value => value + 1); }} className="rounded-lg border px-4 py-2 disabled:opacity-40">التالي</button></nav>}
    {preview && <section aria-label="عرض الشهادة" className="mt-6"><button type="button" onClick={() => setPreview(null)} className="mb-4 text-[#00655c] underline">إغلاق الشهادة</button><CourseCertificateView certificate={preview} /></section>}
  </div>;
}
