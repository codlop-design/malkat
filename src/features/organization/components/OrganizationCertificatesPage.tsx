"use client";

import { AlertCircle, Award, ChevronLeft, ChevronRight, Download, Eye, LockKeyhole, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import BookLoader from "@/src/components/BookLoader";
import { useSettings } from "@/src/features/settings";
import { getOrganizationCertificatePreview } from "@/src/features/organization/api/getOrganizationCertificatePreview";
import { getOrganizationCertificates, getOrganizationCertificatesError } from "@/src/features/organization/api/certificatesClient";
import type { OrganizationCertificate, OrganizationCertificatesResponse } from "@/src/features/organization/types/certificates";
import type { CourseCertificate } from "@/src/features/products/data/courseStages";
import CourseCertificateView from "@/src/features/products/components/detail/CourseCertificateView";
import { openCourseCertificatePrintWindow } from "@/src/features/products/lib/courseCertificateDocument";
import { toast } from "sonner";

const PAGE_SIZE = 15;

type ListState =
  | { status: "loading" }
  | { status: "success"; key: string; data: OrganizationCertificatesResponse }
  | { status: "error"; key: string; kind: "unauthorized" | "forbidden" | "error"; message: string };

type PreviewState =
  | { status: "loading"; row: OrganizationCertificate }
  | { status: "success"; row: OrganizationCertificate; certificate: CourseCertificate }
  | { status: "error"; row: OrganizationCertificate; message: string };

function formatIssuedDate(value: string | null): string {
  if (!value) return "غير متاح";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "غير متاح" : new Intl.DateTimeFormat("ar-EG", { dateStyle: "long", timeZone: "UTC" }).format(date);
}

function ListSkeleton() {
  return <div aria-label="جارٍ تحميل الشهادات" aria-busy="true" className="space-y-3 p-4 sm:p-5">
    {Array.from({ length: 5 }, (_, index) => <div key={index} className="grid animate-pulse grid-cols-1 gap-3 rounded-xl bg-[#f6faf8] p-4 sm:grid-cols-5"><div className="h-5 rounded bg-[#e4eeeb]" /><div className="h-5 rounded bg-[#e4eeeb]" /><div className="h-5 rounded bg-[#e4eeeb]" /><div className="h-5 rounded bg-[#e4eeeb]" /><div className="h-9 rounded bg-[#e4eeeb]" /></div>)}
  </div>;
}

function PreviewModal({ state, onClose, onRetry }: { state: PreviewState; onClose: () => void; onRetry: () => void }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", onKeyDown); };
  }, [onClose]);

  return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-2 sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="certificate-preview-title" className="flex max-h-[96vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#d7e1de] bg-white shadow-2xl">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#e5ebe9] px-4 py-3 sm:px-6">
        <div className="min-w-0"><h2 id="certificate-preview-title" className="font-bold text-[#181d1c]">معاينة الشهادة</h2><p className="mt-1 truncate text-xs text-[#687371]">{state.row.student?.name ?? "الطالب"} · {state.row.course_title ?? "البرنامج"}</p></div>
        <div className="flex shrink-0 items-center gap-2">
          {state.status === "success" ? <button type="button" onClick={() => { const opened = openCourseCertificatePrintWindow(state.certificate); if (!opened) toast.error("تعذر تحميل الشهادة. حاول مرة أخرى."); }} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#00655c] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#00564f]"><Download size={16} aria-hidden />تحميل الشهادة</button> : null}
          <button type="button" onClick={onClose} aria-label="إغلاق معاينة الشهادة" className="flex size-10 shrink-0 items-center justify-center rounded-full text-[#53605d] hover:bg-[#f0f5f2]"><X size={19} aria-hidden /></button>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-auto bg-[#f4f8f6] p-3 sm:p-6">
        {state.status === "loading" ? <div className="flex min-h-72 items-center justify-center"><BookLoader label="جارٍ تحميل الشهادة الرسمية" /></div> : null}
        {state.status === "error" ? <div role="alert" className="flex min-h-72 flex-col items-center justify-center gap-3 text-center"><AlertCircle className="size-9 text-[#a23e36]" aria-hidden /><p className="max-w-lg text-sm leading-6 text-[#8b3830]">{state.message}</p><button type="button" onClick={onRetry} className="rounded-lg border border-[#bdc9c6] px-4 py-2 text-sm font-semibold text-[#00655c]">إعادة المحاولة</button></div> : null}
        {state.status === "success" ? <CourseCertificateView certificate={state.certificate} className="mx-auto w-full max-w-5xl" /> : null}
      </div>
    </section>
  </div>;
}

export default function OrganizationCertificatesPage({ organizationName }: { organizationName: string }) {
  const settings = useSettings();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [retry, setRetry] = useState(0);
  const [list, setList] = useState<ListState>({ status: "loading" });
  const [hasCertificates, setHasCertificates] = useState<boolean | null>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const requestKey = useMemo(() => `${page}|${submittedSearch}|${retry}`, [page, submittedSearch, retry]);
  const visibleList = list.status !== "loading" && list.key === requestKey ? list : { status: "loading" as const };

  useEffect(() => {
    const controller = new AbortController();
    void getOrganizationCertificates({ page, per_page: PAGE_SIZE, search: submittedSearch || undefined }, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        if (!submittedSearch) setHasCertificates((data.pagination?.total ?? data.data.length) > 0);
        setList({ status: "success", key: requestKey, data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setList({ status: "error", key: requestKey, ...getOrganizationCertificatesError(error) });
      });
    return () => controller.abort();
  }, [page, requestKey, retry, submittedSearch]);

  const openPreview = useCallback((row: OrganizationCertificate) => {
    setPreview({ status: "loading", row });
    void getOrganizationCertificatePreview(row, settings?.logo)
      .then((certificate: CourseCertificate) => {
        setPreview((current) => current?.row.certificate_number === row.certificate_number ? { status: "success", row, certificate } : current);
      })
      .catch((error: unknown) => {
        setPreview((current) => current?.row.certificate_number === row.certificate_number ? { status: "error", row, message: error instanceof Error ? error.message : "تعذرت معاينة الشهادة." } : current);
      });
  }, [settings?.logo]);

  const pageData = visibleList.status === "success" ? visibleList.data : null;
  const rows = pageData?.data ?? [];
  const pagination = pageData?.pagination;
  const retryPreview = () => { if (preview) openPreview(preview.row); };

  return <div className="min-w-0">
    <nav aria-label="مسار التصفح" className="mb-6 mt-2"><ol className="inline-flex flex-wrap items-center gap-2 text-sm text-[#53605d]"><li><Link href="/organization/dashboard" className="transition hover:text-[#007c70]">لوحة الجهة</Link></li><li aria-hidden="true" className="text-[#81908c]"><ChevronLeft size={14} /></li><li aria-current="page" className="font-medium text-[#53605d]">شهادات الطلاب</li></ol></nav>

    <section className="rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold text-white sm:text-3xl">شهادات الطلاب {visibleList.status === "success" ? <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white backdrop-blur-xs">{pagination?.total ?? 0} شهادة</span> : null}</h1><p className="mt-2 text-sm text-white/85">متابعة الشهادات التي أصدرتها الإدارة للطلاب التابعين إلى {organizationName}.</p></div><span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs"><LockKeyhole size={14} aria-hidden />عرض فقط</span></div>
    </section>

    <section className="mt-5 overflow-hidden rounded-xl border border-[#d7e1de] bg-white" aria-label="قائمة شهادات الطلاب" aria-busy={visibleList.status === "loading"}>
      {(visibleList.status !== "success" || hasCertificates !== false) ? <div className="flex flex-col gap-3 border-b border-[#e7eeec] p-4 sm:flex-row sm:items-center sm:justify-between"><form className="flex w-full max-w-xl gap-2" onSubmit={(event) => { event.preventDefault(); setPage(1); setSubmittedSearch(search.trim()); }}><label className="min-w-0 flex-1"><span className="sr-only">البحث باسم الطالب أو البرنامج أو رقم الشهادة</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث باسم الطالب أو البرنامج أو رقم الشهادة" className="h-11 w-full rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] px-3 text-right text-sm text-[#181d1c] outline-none focus:border-[#00655c] focus:ring-2 focus:ring-[#00655c]/15" /></label><button type="submit" className="min-h-11 rounded-xl border border-[#d4dfdc] px-4 text-sm font-semibold text-[#00655c] hover:bg-[#f4f8f7]">بحث</button></form><span className="text-xs text-[#687371]">قائمة الشهادات الصادرة فقط</span></div> : null}

      {visibleList.status === "loading" ? <ListSkeleton /> : visibleList.status === "error" ? <div role="alert" className="flex min-h-72 flex-col items-center justify-center gap-3 px-5 text-center"><AlertCircle className="size-9 text-[#a23e36]" aria-hidden /><h2 className="font-semibold text-[#181d1c]">{visibleList.kind === "unauthorized" ? "انتهت جلسة الدخول" : visibleList.kind === "forbidden" ? "لا يمكن الوصول إلى شهادات الجهة" : "تعذر تحميل شهادات الطلاب"}</h2><p className="max-w-lg text-sm leading-6 text-[#8b3830]">تعذر تحميل الشهادات الآن. حاول مرة أخرى.</p>{visibleList.kind === "unauthorized" ? <Link href="/login?redirect=%2Forganization%2Fcertificates" className="rounded-lg bg-[#00655c] px-4 py-2 text-sm font-semibold text-white">تسجيل الدخول</Link> : visibleList.kind === "error" ? <button type="button" onClick={() => setRetry((value) => value + 1)} className="rounded-lg border border-[#bdc9c6] px-4 py-2 text-sm font-semibold text-[#00655c]">إعادة المحاولة</button> : null}</div> : rows.length === 0 ? <div className="flex min-h-72 flex-col items-center justify-center px-5 py-12 text-center"><span className="flex size-14 items-center justify-center rounded-full bg-[#e6f2f0]"><Image src="/certificates/figma/medal-05.svg" alt="" width={26} height={36} aria-hidden /></span><h2 className="mt-4 font-semibold text-[#181d1c]">{submittedSearch ? "لا توجد شهادات مطابقة للبحث" : "لا توجد شهادات صادرة للطلاب بعد"}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#687371]">{submittedSearch ? "جرّب اسمًا أو رقم شهادة آخر." : "عندما تصدر الإدارة شهادة لطالب تابع للجهة، ستظهر هنا لمعاينتها."}</p>{!submittedSearch ? <Link href="/organization/students-progress" className="mt-4 inline-flex min-h-10 items-center rounded-xl border border-[#bdc9c6] px-4 text-sm font-semibold text-[#00655c] hover:bg-[#f0f5f2]">متابعة الطلاب</Link> : null}</div> : <>        <div className="max-w-full overflow-x-auto overscroll-x-contain"><table className="w-full min-w-[900px] text-right"><thead className="bg-[#f1f6f5] text-xs text-[#53605d]"><tr>{["اسم الطالب", "المعلم", "البرنامج", "تاريخ الإصدار", "حالة الشهادة", "الإجراءات"].map((heading) => <th key={heading} scope="col" className="whitespace-nowrap border-b border-[#d7e1de] px-4 py-4 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-[#edf2f1] text-sm">{rows.map((row) => <tr key={`${row.student?.slug ?? "student"}:${row.course_slug ?? "course"}:${row.certificate_number}`} className="hover:bg-[#fbfdfc]"><td className="max-w-52 px-4 py-4"><p className="truncate font-semibold text-[#181d1c]" title={row.student?.name ?? undefined}>{row.student?.name ?? "طالب غير محدد"}</p></td><td className="px-4 py-4 text-[#3e4947]">{row.teacher?.name ?? organizationName}</td><td className="max-w-56 px-4 py-4"><p className="truncate font-medium" title={row.course_title ?? undefined}>{row.course_title ?? "برنامج غير محدد"}</p><p className="mt-1 text-xs text-[#687371]">{row.certificate_number}</p></td><td className="whitespace-nowrap px-4 py-4 text-[#3e4947]" title={row.issued_at ?? undefined}>{row.issued_at_hijri || formatIssuedDate(row.issued_at)}</td><td className="px-4 py-4"><span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#d3f7e9] px-3 py-1 text-xs font-semibold text-[#006b4f]"><Award size={14} aria-hidden />صادرة</span></td><td className="px-4 py-4"><button type="button" onClick={() => openPreview(row)} className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#bdc9c6] bg-white px-3 text-xs font-semibold text-[#00655c] hover:bg-[#f0f5f2]" aria-label={`معاينة شهادة ${row.student?.name ?? "الطالب"}`}><Eye size={15} aria-hidden />معاينة</button></td></tr>)}</tbody></table></div>
        {pagination && pagination.last_page > 1 ? <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#d7e1de] bg-[#fafcfb] px-4 py-3 text-xs text-[#687371] sm:flex-row"><span>عرض {pagination.from ?? 0}–{pagination.to ?? 0} من {pagination.total} شهادة</span><nav aria-label="صفحات الشهادات" className="flex items-center gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="flex size-9 items-center justify-center rounded-lg border border-[#d7e1de] bg-white disabled:opacity-40" aria-label="الصفحة السابقة"><ChevronRight size={16} aria-hidden /></button><span aria-live="polite">{pagination.current_page} / {pagination.last_page}</span><button type="button" disabled={page >= pagination.last_page} onClick={() => setPage((current) => current + 1)} className="flex size-9 items-center justify-center rounded-lg border border-[#d7e1de] bg-white disabled:opacity-40" aria-label="الصفحة التالية"><ChevronLeft size={16} aria-hidden /></button></nav></footer> : null}
      </>}
    </section>
    {preview ? <PreviewModal state={preview} onClose={() => setPreview(null)} onRetry={retryPreview} /> : null}
  </div>;
}
