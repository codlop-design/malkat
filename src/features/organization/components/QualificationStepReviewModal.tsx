"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";

type Props = {
  stepTitle: string;
  currentStatus: string;
  busy: boolean;
  onClose: () => void;
  onConfirm: (status: "accepted" | "rejected", reason: string | null) => void;
};

export default function QualificationStepReviewModal({ stepTitle, currentStatus, busy, onClose, onConfirm }: Props) {
  const [status, setStatus] = useState<"accepted" | "rejected">("accepted");
  const [reason, setReason] = useState("");
  const trimmedReason = reason.trim();
  const canSubmit = !busy && (status === "accepted" || (trimmedReason.length > 0 && trimmedReason.length <= 1000));

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/45 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="qualification-step-review-title" dir="rtl" className="w-full max-w-[540px] overflow-hidden rounded-xl border border-[#bdc9c6] bg-white shadow-2xl">
        <header className="flex items-center justify-between gap-4 border-b border-[#d7e1de] px-5 py-4">
          <div><p className="text-xs font-medium text-[#007c70]">مراجعة مسار التأهيل</p><h2 id="qualification-step-review-title" className="mt-1 text-lg font-bold text-[#181d1c]">مراجعة الخطوة</h2></div>
          <button type="button" disabled={busy} onClick={onClose} aria-label="إغلاق" className="rounded-full p-1.5 text-[#454f4d] transition hover:bg-[#f0f5f2] disabled:opacity-50"><X size={18} aria-hidden /></button>
        </header>
        <div className="space-y-4 px-5 py-5">
          <div><p className="text-xs text-[#687371]">الخطوة</p><p className="mt-1 font-semibold text-[#181d1c]">{stepTitle}</p></div>
          <p className="text-sm text-[#53605d]">الحالة الحالية: <span className="font-semibold">{currentStatus}</span></p>
          <fieldset disabled={busy} className="grid grid-cols-2 gap-3">
            <legend className="mb-2 text-sm font-semibold text-[#181d1c]">قرار المراجعة</legend>
            <label className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm font-medium ${status === "accepted" ? "border-[#008075] bg-[#edf8f4] text-[#006b4d]" : "border-[#d7e1de] text-[#53605d]"}`}>
              <input type="radio" name="qualification-step-status" value="accepted" checked={status === "accepted"} onChange={() => setStatus("accepted")} />
              <Check size={16} aria-hidden /> اعتماد الخطوة
            </label>
            <label className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm font-medium ${status === "rejected" ? "border-[#d2453c] bg-[#fff4f2] text-[#a23e36]" : "border-[#d7e1de] text-[#53605d]"}`}>
              <input type="radio" name="qualification-step-status" value="rejected" checked={status === "rejected"} onChange={() => setStatus("rejected")} />
              رفض الخطوة
            </label>
          </fieldset>
          {status === "rejected" ? <div><label htmlFor="qualification-step-rejection" className="mb-2 block text-sm font-semibold text-[#181d1c]">سبب الرفض <span className="text-rose-600">*</span></label><textarea id="qualification-step-rejection" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={1000} rows={4} required aria-describedby="qualification-step-rejection-count" className="w-full resize-y rounded-lg border border-[#bdc9c6] px-3 py-2.5 text-sm outline-none focus:border-[#007c70] focus:ring-2 focus:ring-[#007c70]/15" placeholder="اكتب ملاحظة توضح للمعلم ما يحتاج إلى تعديل"/><p id="qualification-step-rejection-count" className="mt-1 text-xs text-[#687371]">{trimmedReason.length}/1000</p></div> : null}
        </div>
        <footer className="flex justify-start gap-2 border-t border-[#d7e1de] px-5 py-4">
          <button type="button" disabled={!canSubmit} onClick={() => onConfirm(status, status === "rejected" ? trimmedReason : null)} className="min-w-[138px] rounded-xl bg-[#007c70] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00655c] disabled:cursor-not-allowed disabled:opacity-50">{busy ? "جارٍ حفظ المراجعة…" : status === "accepted" ? "تأكيد الاعتماد" : "تأكيد الرفض"}</button>
          <button type="button" disabled={busy} onClick={onClose} className="rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] px-5 py-2.5 text-sm font-semibold text-[#181d1c] transition hover:bg-[#e5efec] disabled:opacity-60">إلغاء</button>
        </footer>
      </section>
    </div>
  );
}
