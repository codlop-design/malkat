"use client";

import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  FileVideo,
  Loader2,
  RefreshCw,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";

import {
  fetchTeacherQualification,
  reuploadQualificationItem,
  uploadQualificationItem,
} from "@/src/features/teacher/api/qualificationClient";
import type {
  TeacherQualificationData,
  TeacherQualificationItem,
} from "@/src/features/teacher/types";
import { cn } from "@/src/lib/utils";

type TeacherQualificationViewProps = {
  initialData: TeacherQualificationData | null;
};

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const ACCEPTED_VIDEO_TYPES =
  ".mp4,.mov,.avi,.webm,video/mp4,video/quicktime,video/x-msvideo,video/webm";

const ITEM_TYPE_LABELS: Record<string, string> = {
  video: "فيديو تأهيلي",
  image: "صورة",
  audio: "ملف صوتي",
  file: "مستند",
  text: "نص",
  lesson: "درس",
  assessment: "تقويم",
  performance_task: "مهمة أدائية",
};

function getStatusBadge(status: string | null) {
  if (status === "accepted" || status === "approved") {
    return {
      wrapper: "border-emerald-200 bg-emerald-50/80",
      pill: "bg-emerald-100 text-emerald-800",
      icon: CheckCircle2,
      iconColor: "bg-emerald-600 text-white",
    };
  }

  if (status === "rejected") {
    return {
      wrapper: "border-rose-200 bg-rose-50/80",
      pill: "bg-rose-100 text-rose-800",
      icon: XCircle,
      iconColor: "bg-rose-600 text-white",
    };
  }

  return {
    wrapper: "border-amber-200 bg-amber-50/75",
    pill: "bg-amber-100 text-amber-800",
    icon: Clock,
    iconColor: "bg-amber-500 text-white",
  };
}

function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function TeacherQualificationView({
  initialData,
}: TeacherQualificationViewProps) {
  const router = useRouter();
  const [data, setData] = useState<TeacherQualificationData | null>(initialData);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [reuploadingSlug, setReuploadingSlug] = useState<string | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  if (!data) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xs">
        <AlertCircle
          className="mx-auto size-10 text-rose-500"
          strokeWidth={1.75}
          aria-hidden
        />
        <h1 className="mt-3 text-lg font-bold text-[#171717]">
          تعذر تحميل بيانات مسار التأهيل
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          تأكد من اتصالك بالسيرفر وحاول تحديث الصفحة.
        </p>
      </div>
    );
  }

  const overallBadge = getStatusBadge(data.status);
  const OverallIcon = overallBadge.icon;
  const isAccepted =
    data.status === "accepted" || data.status === "approved";

  async function refreshQualification() {
    const fresh = await fetchTeacherQualification();
    if (fresh) {
      setData(fresh);
    }
    router.refresh();
  }

  function handleSelectUploadFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      toast.error("حجم الفيديو يجب ألا يتجاوز 100 ميجابايت");
      event.target.value = "";
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  }

  async function handleUploadSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedFile || isUploading) return;

    setIsUploading(true);
    const result = await uploadQualificationItem(selectedFile, "video");
    setIsUploading(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    setSelectedFile(null);
    if (uploadInputRef.current) {
      uploadInputRef.current.value = "";
    }
    await refreshQualification();
  }

  async function handleReuploadFile(
    item: TeacherQualificationItem,
    file: File | null,
  ) {
    if (!file || reuploadingSlug) return;

    if (file.size > MAX_VIDEO_BYTES) {
      toast.error("حجم الملف يجب ألا يتجاوز 100 ميجابايت");
      return;
    }

    setReuploadingSlug(item.slug);
    const result = await reuploadQualificationItem(item.slug, file);
    setReuploadingSlug(null);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    await refreshQualification();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F6F4] px-3 py-1 text-xs font-bold text-primary">
              <Award className="size-3.5" aria-hidden />
              <span>مسار تأهيل المعلم</span>
            </span>
            <h1 className="mt-2 text-2xl font-bold text-[#171717]">
              متطلبات الاعتماد والتأهيل
            </h1>
            <p className="mt-1 text-sm text-[#6B7280]">
              ارفع متطلبات التأهيل الخاصة بك وتابع حالة مراجعة الإدارة قبل البدء
              مع طلابك.
            </p>
          </div>
        </div>

        <div
          className={cn(
            "mt-5 rounded-2xl border p-4",
            overallBadge.wrapper,
          )}
        >
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                overallBadge.iconColor,
              )}
            >
              <OverallIcon className="size-5" aria-hidden />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-[#171717]">
                  حالة التأهيل الحالية:
                </span>
                <span
                  className={cn(
                    "rounded-full px-3 py-0.5 text-xs font-bold",
                    overallBadge.pill,
                  )}
                >
                  {data.status_label ?? "قيد الانتظار"}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#4B5563]">
                {isAccepted
                  ? "تم اعتماد تأهيلك من الإدارة بنجاح، ويمكنك الآن إضافة الطلاب ومتابعتهم."
                  : data.status === "rejected"
                    ? "يرجى مراجعة سبب الرفض في العناصر بالأسفل وإعادة رفع الملف المطلوب."
                    : "بعد رفع الفيديو المطلوب ستتم مراجعته من الإدارة لاعتماد حسابك."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {!isAccepted ? (
        <form
          onSubmit={handleUploadSubmit}
          className="rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-xs"
        >
          <h2 className="text-base font-bold text-[#171717]">
            رفع فيديو التأهيل
          </h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            الصيغ المدعومة: MP4, MOV, AVI, WEBM (بحد أقصى 100 ميجابايت).
          </p>

          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/25 bg-[#F8FCFB] px-4 py-8 text-center transition hover:border-primary/50 hover:bg-[#F1F9F8]">
            <UploadCloud
              className="size-10 text-primary"
              strokeWidth={1.75}
              aria-hidden
            />
            <span className="mt-3 text-sm font-bold text-[#171717]">
              {selectedFile ? selectedFile.name : "اختر ملف الفيديو من جهازك"}
            </span>
            <span className="mt-1 text-xs text-[#6B7280]">
              {selectedFile
                ? `الحجم: ${formatFileSize(selectedFile.size)}`
                : "اضغط هنا لاختيار الفيديو"}
            </span>
            <input
              ref={uploadInputRef}
              type="file"
              accept={ACCEPTED_VIDEO_TYPES}
              onChange={handleSelectUploadFile}
              disabled={isUploading}
              className="sr-only"
            />
          </label>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={!selectedFile || isUploading}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  <span>جاري الرفع...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="size-4" aria-hidden />
                  <span>رفع للمراجعة</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : null}

      <div className="rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-[#171717]">
          العناصر المرفوعة ({data.items.length})
        </h2>

        {data.items.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#D5E3E0] bg-[#F9FCFB] p-8 text-center text-sm text-[#6B7280]">
            لم تقم برفع أي ملفات تأهيل بعد.
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            {data.items.map((item) => {
              const badge = getStatusBadge(item.status);
              const submittedLabel = formatDate(item.submitted_at);
              const isRejected = item.status === "rejected";
              const isReuploading = reuploadingSlug === item.slug;

              return (
                <div
                  key={item.slug}
                  className="rounded-2xl border border-[#E5EFED] bg-[#FAFDFC] p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F6F4] text-primary">
                        <FileVideo className="size-5" aria-hidden />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#171717]">
                          {ITEM_TYPE_LABELS[item.type ?? ""] ??
                            item.type ??
                            "ملف تأهيلي"}
                        </p>
                        {submittedLabel ? (
                          <p className="text-xs text-[#6B7280]">
                            تاريخ الرفع: {submittedLabel}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-bold",
                          badge.pill,
                        )}
                      >
                        {item.status_label}
                      </span>
                    </div>
                  </div>

                  {item.type === "video" && item.file_url ? (
                    <div className="mt-4 overflow-hidden rounded-xl border border-[#E5EFED] bg-black">
                      <video
                        controls
                        preload="metadata"
                        src={item.file_url}
                        className="max-h-72 w-full"
                      />
                    </div>
                  ) : null}

                  {isRejected ? (
                    <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5">
                      <p className="text-xs font-bold text-rose-800">
                        سبب الرفض:
                      </p>
                      <p className="mt-1 text-xs text-rose-700">
                        {item.rejection_reason ??
                          "يرجى مراجعة المتطلبات وإعادة رفع الملف."}
                      </p>

                      <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700">
                        {isReuploading ? (
                          <>
                            <Loader2
                              className="size-3.5 animate-spin"
                              aria-hidden
                            />
                            <span>جاري إعادة الرفع...</span>
                          </>
                        ) : (
                          <>
                            <RefreshCw className="size-3.5" aria-hidden />
                            <span>إعادة رفع الملف</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept={ACCEPTED_VIDEO_TYPES}
                          disabled={isReuploading}
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null;
                            void handleReuploadFile(item, file);
                            e.target.value = "";
                          }}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
