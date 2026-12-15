"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BookLoader from "@/src/components/BookLoader";
import { getStudentAssessments, type StudentAssessment } from "../../api/studentProfileClient";
import MyCertificatesList from "./MyCertificatesList";

type Props = { tab: "certificates" | "assessments" };

export default function StudentRecordsTab({ tab }: Props) {
  const [assessments, setAssessments] = useState<StudentAssessment[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (tab !== "assessments") return;
    const controller = new AbortController();
    void getStudentAssessments(page, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setAssessments(result.data);
      setPagination(result.pagination);
      setStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setStatus("error");
    });
    return () => controller.abort();
  }, [tab, page, retry]);

  if (tab === "certificates") return <MyCertificatesList />;

  return <div>
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 className="profile-section-title !mb-0">التقويمات</h1>
      {status === "ready" && <span className="text-sm text-[#3e4947]">{pagination.total}</span>}
    </div>
    {status === "loading" ? <div className="profile-empty"><BookLoader label="جارٍ تحميل التقويمات…" /></div> : null}
    {status === "error" ? <div className="profile-empty" role="alert"><p>تعذر تحميل التقويمات</p><button type="button" onClick={() => { setStatus("loading"); setRetry((value) => value + 1); }}>إعادة المحاولة</button></div> : null}
    {status === "ready" ? <div className="profile-table-scroll"><table className="profile-assessments"><thead><tr>{["التقويم", "البرنامج", "الدرجة", "الحالة", "الإجراء"].map((label) => <th key={label}>{label}</th>)}</tr></thead><tbody>
      {assessments.length ? assessments.map((item) => <tr key={item.slug}>
        <td className="font-semibold">{item.quiz_title || "—"}</td>
        <td>{item.course_title || "—"}</td>
        <td className={item.status === "failed" ? "text-red-700" : "text-[#00655c]"}>{item.score === null ? "—" : `${item.score}%`}</td>
        <td><span className={`profile-status is-${item.status}`}>{item.status_label}</span></td>
        <td>{item.course_slug ? <Link className="profile-assessment-action" href={`/products/courses/${encodeURIComponent(item.course_slug)}`}>{item.can_retry ? "إعادة المحاولة" : item.can_review ? "عرض البرنامج والتقويم" : "متابعة البرنامج"}</Link> : "—"}</td>
      </tr>) : <tr><td colSpan={5}><div className="profile-empty">لا توجد تقويمات حاليًا</div></td></tr>}
    </tbody></table></div> : null}
    {status === "ready" && pagination.last_page > 1 ? <nav aria-label="صفحات النتائج" className="mt-6 flex items-center justify-center gap-4">
      <button type="button" disabled={page <= 1} onClick={() => { setStatus("loading"); setPage((value) => value - 1); }} className="rounded-lg border px-4 py-2 disabled:opacity-40">السابق</button>
      <span>{page} / {pagination.last_page}</span>
      <button type="button" disabled={page >= pagination.last_page} onClick={() => { setStatus("loading"); setPage((value) => value + 1); }} className="rounded-lg border px-4 py-2 disabled:opacity-40">التالي</button>
    </nav> : null}
  </div>;
}
