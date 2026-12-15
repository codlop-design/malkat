"use client";

import { ShieldCheck, X } from "lucide-react";

export default function QualificationApprovalModal({ teacherName, busy, uncertain = false, onClose, onConfirm, onRefresh }: { teacherName: string; busy: boolean; uncertain?: boolean; onClose: () => void; onConfirm: () => void; onRefresh?: () => void }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4">
      <section role="alertdialog" aria-modal="true" aria-labelledby="qualification-approval-title" dir="rtl" className="w-full max-w-[514px] overflow-hidden rounded-xl border border-[#bdc9c6] bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-[#d7e1de] px-5 py-4">
          <h2 id="qualification-approval-title" className="text-base font-bold text-[#181d1c]">تأكيد اعتماد تأهيل المعلم</h2>
          <button type="button" disabled={busy} onClick={onClose} aria-label="إغلاق" className="rounded-full p-1.5 text-[#454f4d] transition hover:bg-[#f0f5f2] disabled:opacity-50"><X size={18} /></button>
        </header>
        <div className="flex items-start gap-3 px-5 py-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#d1f6e7] text-[#006b4d]"><ShieldCheck size={22} aria-hidden /></span>
          <div className="pt-0.5"><p className="text-sm font-semibold leading-6 text-[#181d1c]">هل أنت متأكد من اعتماد تأهيل المعلم «{teacherName}»؟</p><p className="mt-1 text-sm leading-6 text-[#687371]">سيُسجّل الخادم حالة التأهيل «معتمد». هذا الإجراء لا يغيّر حالة حساب المعلم.</p></div>
        </div>
        {uncertain ? <div role="alert" className="mx-5 mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-900">تعذر التأكد من نتيجة الطلب. تحقّق من حالة التأهيل قبل محاولة الاعتماد مرة أخرى.</div> : null}
        <div className="mx-5 border-t border-[#d7e1de]" />
        <footer className="flex justify-start gap-2 px-5 py-3">
          {uncertain ? <button type="button" disabled={busy || !onRefresh} onClick={onRefresh} className="min-w-[122px] rounded-xl bg-[#007c70] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00655c] disabled:opacity-60">{busy ? "جارٍ التحقق…" : "التحقق من الحالة"}</button> : <button type="button" disabled={busy} onClick={onConfirm} className="min-w-[122px] rounded-xl bg-[#007c70] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00655c] disabled:opacity-60">{busy ? "جارٍ اعتماد التأهيل…" : "تأكيد الاعتماد"}</button>}
          <button type="button" disabled={busy} onClick={onClose} className="min-w-[62px] rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] px-5 py-2.5 text-sm font-semibold text-[#181d1c] transition hover:bg-[#e5efec] disabled:opacity-60">إلغاء</button>
        </footer>
      </section>
    </div>
  );
}
