"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BookLoader from "@/src/components/BookLoader";
import { getStudentCourses, type StudentCourse } from "../../api/studentProfileClient";

type Props = { tab: "programs" };

export default function LearningProfileTab({ tab }: Props) {
  const [programs, setPrograms] = useState<StudentCourse[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getStudentCourses(page, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setPrograms(result.data);
      setLastPage(result.pagination.last_page);
      setStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setStatus("error");
    });
    return () => controller.abort();
  }, [tab, page, retry]);

  return <div>
    <h1 className="profile-section-title">برامجي</h1>
    {status === "loading" ? <div className="profile-empty"><BookLoader label="جارٍ تحميل البرامج…" /></div> : status === "error" ? <div className="profile-empty" role="alert"><p>تعذر تحميل البرامج</p><button onClick={() => { setStatus("loading"); setRetry(value => value + 1); }} type="button">إعادة المحاولة</button></div> : programs.length ? <div className="profile-program-grid">
      {programs.map(program => {
        const progress = Math.max(0, Math.min(100, program.progress_percentage));
        const finished = progress === 100;
        return <article key={program.slug} className="profile-program-card">
          <div className="profile-program-image">
            {program.image && <img src={program.image} alt="" />}
            <span className={`profile-program-status ${finished ? "is-finished" : ""}`}>{finished ? "منتهي" : "شغال"}</span>
          </div>
          <div className="profile-program-body">
            <h2>{program.title}</h2>
            <p>{program.total_stages > 0 ? `المرحلة ${program.current_stage_number} من ${program.total_stages}` : program.current_stage || "لا توجد مراحل متاحة"}</p>
            <div className="profile-progress-label"><span>نسبة التقدم</span><span dir="ltr">{progress}%</span></div>
            <div className={`profile-progress-track ${finished ? "is-finished" : ""}`} role="progressbar" aria-label={`نسبة التقدم في ${program.title}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="profile-program-footer"><Link href={`/student/courses/${encodeURIComponent(program.slug)}`}>{finished ? "عرض المساق" : "كمل التعلم"}</Link></div>
        </article>;
      })}
    </div> : <div className="profile-empty"><p>لا توجد برامج مشترَك بها حاليًا</p><Link href="/bundle-products">تصفح البرامج</Link></div>}
    {status === "ready" && lastPage > 1 && <nav aria-label="صفحات البرامج" className="mt-6 flex items-center justify-center gap-4">
      <button type="button" disabled={page <= 1} className="rounded-lg border px-4 py-2 disabled:opacity-40" onClick={() => { setStatus("loading"); setPage(value => value - 1); }}>السابق</button>
      <span>{page} / {lastPage}</span>
      <button type="button" disabled={page >= lastPage} className="rounded-lg border px-4 py-2 disabled:opacity-40" onClick={() => { setStatus("loading"); setPage(value => value + 1); }}>التالي</button>
    </nav>}
  </div>;
}
