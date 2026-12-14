export const SUBMISSION_TYPE_LABELS: Record<string, string> = {
  assessment: "تقويم",
  performance_task: "مهمة أدائية",
  final_assessment: "تقويم نهائي",
};

export const TEMPLATE_TYPE_LABELS: Record<string, string> = {
  mcq: "اختيار من متعدد",
  essay: "سؤال مقالي",
  image: "صورة",
  text: "نص",
  audio: "صوت",
  file: "ملف",
  video: "فيديو",
};

export function getCorrectionStatusBadge(
  needsReview: boolean,
  passed: boolean,
  status: string,
): { pill: string; isPending: boolean } {
  if (needsReview || status === "pending" || status === "pending_review") {
    return {
      pill: "bg-amber-100 text-amber-800",
      isPending: true,
    };
  }

  if (passed || status === "accepted" || status === "passed") {
    return {
      pill: "bg-emerald-100 text-emerald-800",
      isPending: false,
    };
  }

  return {
    pill: "bg-rose-100 text-rose-800",
    isPending: false,
  };
}

export function formatTeacherDateTime(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
