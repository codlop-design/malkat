import type { OrganizationTeacherQualification } from "../types/teacherQualifications";

export function canApproveOrganizationTeacherQualification(
  qualification: OrganizationTeacherQualification,
): boolean {
  return qualification.status === "pending"
    && qualification.steps.length > 0
    && qualification.steps.every((step) => step.is_completed && step.status === "accepted");
}

export function getQualificationApprovalLabel(
  qualification: OrganizationTeacherQualification,
): string {
  if (qualification.status === "accepted") return "تم اعتماد المتطلبات";
  if (qualification.status === "rejected") return "مطلوب إعادة التسليم";
  if (qualification.steps.some((step) => step.is_completed && step.status === "pending" && step.submitted_at !== null)) return "قيد المراجعة";
  if (qualification.status === "pending") return "لم يُطلب الاعتماد بعد";
  return "حالة الاعتماد غير متاحة";
}

export function getQualificationStepLabel(type: string): string {
  const labels: Record<string, string> = {
    lesson: "درس",
    assessment: "تقويم",
    performance_task: "مهمة أدائية",
    video: "فيديو",
    file: "ملف",
    image: "صورة",
    audio: "صوت",
    text: "نص",
  };
  return labels[type] ?? type;
}
