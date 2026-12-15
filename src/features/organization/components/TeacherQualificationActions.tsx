"use client";

import { Eye, Pencil, ShieldCheck, UserCheck, UserX } from "lucide-react";
import Link from "next/link";

import { canApproveOrganizationTeacherQualification } from "../utils/teacherQualification";
import type { OrganizationTeacher } from "../types/teachers";
import type { OrganizationTeacherQualification } from "../types/teacherQualifications";

function ActionButton({
  label,
  tone,
  disabled,
  onClick,
  layout,
  children,
}: {
  label: string;
  tone: "primary" | "success" | "danger";
  disabled?: boolean;
  onClick: () => void;
  layout: "icons" | "buttons";
  children: React.ReactNode;
}) {
  const toneClass = tone === "primary"
    ? "border-[#bdc9c6] bg-[#f0f5f2] text-[#00655c] hover:bg-[#e4efec]"
    : tone === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
      : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100";
  return (
    <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className={`inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-lg border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007c70] disabled:cursor-wait disabled:opacity-45 ${layout === "icons" ? "size-9" : "px-3 text-xs font-semibold"} ${toneClass}`}>
      {children}
      {layout === "buttons" ? <span>{label}</span> : null}
    </button>
  );
}

export default function TeacherQualificationActions({
  qualification,
  account,
  detailsHref,
  busy = false,
  loading = false,
  showDetails = true,
  layout = "icons",
  onEdit,
  onApprove,
  onToggleStatus,
}: {
  qualification: OrganizationTeacherQualification;
  account: OrganizationTeacher | null;
  detailsHref: string;
  busy?: boolean;
  loading?: boolean;
  showDetails?: boolean;
  layout?: "icons" | "buttons";
  onEdit: () => void;
  onApprove: () => void;
  onToggleStatus: () => void;
}) {
  return (
    <div className="flex items-center justify-end gap-1.5" dir="ltr">
      {showDetails ? <Link href={detailsHref} title="عرض تفاصيل التأهيل" aria-label="عرض تفاصيل التأهيل" className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] text-[#00655c] transition hover:bg-[#e4efec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007c70] ${layout === "icons" ? "size-9" : "min-h-9 px-3 text-xs font-semibold"}`}><Eye size={16} aria-hidden />{layout === "buttons" ? "تفاصيل التأهيل" : null}</Link> : null}
      <ActionButton label="تعديل البيانات" tone="primary" layout={layout} disabled={loading || busy} onClick={onEdit}><Pencil size={15} aria-hidden /></ActionButton>
      {canApproveOrganizationTeacherQualification(qualification) ? <ActionButton label="اعتماد التأهيل" tone="success" layout={layout} disabled={busy || loading} onClick={onApprove}><ShieldCheck size={16} aria-hidden /></ActionButton> : null}
      {account ? account.is_active
        ? <ActionButton label="إيقاف المعلم" tone="danger" layout={layout} disabled={busy || loading} onClick={onToggleStatus}><UserX size={16} aria-hidden /></ActionButton>
        : <ActionButton label="إعادة تفعيل المعلم" tone="success" layout={layout} disabled={busy || loading} onClick={onToggleStatus}><UserCheck size={16} aria-hidden /></ActionButton>
        : null}
    </div>
  );
}
