"use client";

import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileBadge2,
  FileText,
  FileVideo,
  IdCard,
  Image as ImageIcon,
  MapPin,
  Send,
  UploadCloud,
  UserPlus,
  X,
  XCircle,
} from "lucide-react";
import BookLoader from "@/src/components/BookLoader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  fetchTeacherQualification,
  resubmitQualificationTextItem,
  reuploadQualificationItem,
  submitQualificationTextItem,
  uploadQualificationItem,
} from "@/src/features/teacher/api/qualificationClient";
import type {
  TeacherQualificationData,
  TeacherQualificationItem,
} from "@/src/features/teacher/types";
import { cn } from "@/src/lib/utils";

type TeacherQualificationViewProps = {
  initialData: TeacherQualificationData | null;
  isFoundationCompleted?: boolean;
  onGoToStep2?: () => void;
};

type FileTypeKey = "video" | "personal_photo" | "id_document";
type TextTypeKey = "national_id" | "national_address";
type RequirementTypeKey = FileTypeKey | TextTypeKey;

type RequirementSpec = {
  type: RequirementTypeKey;
  title: string;
  description: string;
  kind: "file" | "text";
  accept?: string;
  allowedExtensions?: string[];
  allowedMimes?: string[];
  maxBytes?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  patternMessage?: string;
  hint: string;
  placeholder?: string;
  digitsOnly?: boolean;
  shortAddress?: boolean;
  optional?: boolean;
  icon: typeof FileVideo;
};

const MAX_200MB = 200 * 1024 * 1024;
const MAX_10MB = 10 * 1024 * 1024;

const QUALIFICATION_REQUIREMENTS: RequirementSpec[] = [
  {
    type: "national_id",
    title: "رقم الهوية الوطنية",
    description: "أدخل رقم الهوية الوطنية السعودية (10 أرقام تبدأ بـ 1 أو 2).",
    kind: "text",
    digitsOnly: true,
    minLength: 10,
    maxLength: 10,
    pattern: /^[12][0-9]{9}$/,
    patternMessage:
      "رقم الهوية الوطنية السعودية يجب أن يتكون من 10 أرقام ويبدأ بـ 1 أو 2",
    placeholder: "10********",
    hint: "10 أرقام تبدأ بـ 1 أو 2",
    icon: IdCard,
  },
  {
    type: "national_address",
    title: "العنوان الوطني",
    description:
      "أدخل العنوان الوطني المختصر الخاص بك: 4 أحرف إنجليزية تليها 4 أرقام (اختياري).",
    kind: "text",
    optional: true,
    shortAddress: true,
    minLength: 8,
    maxLength: 8,
    pattern: /^[A-Z]{4}[0-9]{4}$/,
    patternMessage:
      "العنوان الوطني المختصر يجب أن يتكون من 4 أحرف إنجليزية تليها 4 أرقام (مثال: DMAG3000)",
    placeholder: "مثال: DMAG3000",
    hint: "اختياري · 4 أحرف إنجليزية + 4 أرقام (مثال: DMAG3000)",
    icon: MapPin,
  },
  {
    type: "personal_photo",
    title: "الصورة الشخصية",
    description: "ارفع صورة شخصية واضحة وحديثة.",
    kind: "file",
    accept: ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp",
    allowedExtensions: ["jpg", "jpeg", "png", "webp"],
    allowedMimes: ["image/jpeg", "image/png", "image/webp"],
    maxBytes: MAX_10MB,
    hint: "JPG, PNG, WEBP (بحد أقصى 10 ميجابايت)",
    icon: ImageIcon,
  },
  {
    type: "id_document",
    title: "صورة الهوية / الإقامة",
    description: "ارفع صورة أو ملف PDF لوثيقة الهوية الوطنية أو الإقامة.",
    kind: "file",
    accept:
      ".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp",
    allowedExtensions: ["pdf", "jpg", "jpeg", "png", "webp"],
    allowedMimes: [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ],
    maxBytes: MAX_10MB,
    hint: "PDF, JPG, PNG, WEBP (بحد أقصى 10 ميجابايت)",
    icon: FileBadge2,
  },
  {
    type: "video",
    title: "فيديو التأهيل التعريفي",
    description: "ارفع فيديو تعريفي / تدريسي قصير لمراجعته من الإدارة.",
    kind: "file",
    accept:
      ".mp4,.mov,.avi,.webm,video/mp4,video/quicktime,video/x-msvideo,video/webm",
    allowedExtensions: ["mp4", "mov", "avi", "webm"],
    allowedMimes: [
      "video/mp4",
      "video/quicktime",
      "video/x-msvideo",
      "video/webm",
    ],
    maxBytes: MAX_200MB,
    hint: "MP4, MOV, AVI, WEBM (بحد أقصى 200 ميجابايت)",
    icon: FileVideo,
  },
];

function validateFileForSpec(spec: RequirementSpec, file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const validExt =
    !spec.allowedExtensions || spec.allowedExtensions.includes(ext);
  const validMime =
    !spec.allowedMimes ||
    !file.type ||
    spec.allowedMimes.includes(file.type.toLowerCase());

  if (!validExt || !validMime) {
    return `صيغة الملف غير مدعومة. الصيغ المسموحة: ${spec.allowedExtensions?.join(", ").toUpperCase() ?? ""}`;
  }

  if (spec.maxBytes && file.size > spec.maxBytes) {
    const maxMb = Math.round(spec.maxBytes / (1024 * 1024));
    return `حجم الملف يجب ألا يتجاوز ${maxMb} ميجابايت`;
  }

  return null;
}

function validateTextForSpec(
  spec: RequirementSpec,
  value: string,
): string | null {
  if (!value) {
    if (spec.optional) return null;
    return `يرجى إدخال ${spec.title}`;
  }

  if (spec.digitsOnly && !/^[0-9]+$/.test(value)) {
    return "رقم الهوية الوطنية يجب أن يحتوي على أرقام فقط";
  }

  if (spec.minLength && value.length < spec.minLength) {
    return `${spec.title} يجب أن لا يقل عن ${spec.minLength} ${spec.digitsOnly ? "أرقام" : "أحرف"}`;
  }

  if (spec.maxLength && value.length > spec.maxLength) {
    return `${spec.title} يجب أن لا يتجاوز ${spec.maxLength} ${spec.digitsOnly ? "رقماً" : "حرفاً"}`;
  }

  if (spec.pattern && !spec.pattern.test(value)) {
    return spec.patternMessage ?? `صيغة ${spec.title} غير صحيحة`;
  }

  return null;
}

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
    timeZone: "Asia/Riyadh",
  }).format(date);
}

function getQualificationProxyUrl(
  fileUrl: string | null,
  version?: string | number | null,
): string | null {
  if (!fileUrl) return null;
  if (
    fileUrl.startsWith("blob:") ||
    fileUrl.startsWith("/api/teacher/qualification-file")
  ) {
    return fileUrl;
  }
  const params = new URLSearchParams({ url: fileUrl });
  if (version !== undefined && version !== null && version !== "") {
    params.set("v", String(version));
  }
  return `/api/teacher/qualification-file?${params.toString()}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type PreviewTarget = {
  url: string;
  kind: "image" | "video" | "pdf" | "file";
  title: string;
  revokeOnClose?: boolean;
};

function QualificationItemPreview({
  item,
  mediaRevision,
  onPreview,
}: {
  item: TeacherQualificationItem;
  mediaRevision: number;
  onPreview: (target: PreviewTarget) => void;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (item.value) {
    return (
      <div className="mt-3 rounded-xl border border-[#E5EFED] bg-white px-4 py-2.5 text-sm font-bold text-[#171717]">
        {item.value}
      </div>
    );
  }

  const version = `${item.submitted_at ?? ""}-${mediaRevision}`;
  const proxyUrl = getQualificationProxyUrl(item.file_url, version);
  if (!proxyUrl || !item.file_url) return null;

  if (item.type === "video") {
    return (
      <div className="mt-3 overflow-hidden rounded-xl border border-[#E5EFED] bg-black">
        <video
          key={proxyUrl}
          controls
          preload="metadata"
          src={proxyUrl}
          className="max-h-72 w-full"
        />
      </div>
    );
  }

  const isPdf =
    item.file_url.toLowerCase().includes(".pdf") ||
    (item.type === "id_document" && failedUrl === proxyUrl);

  if (isPdf) {
    return (
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5EFED] bg-white px-4 py-3 text-xs font-semibold text-[#374151]">
        <div className="flex items-center gap-2">
          <FileText className="size-4 text-primary" aria-hidden />
          <span>تم إرفاق المستند بنجاح</span>
        </div>
        <button
          type="button"
          onClick={() =>
            onPreview({
              url: proxyUrl,
              kind: "pdf",
              title: item.title ?? "معاينة المستند",
            })
          }
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-[#F4FAF9] px-3 py-1.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
        >
          <Eye className="size-3.5" aria-hidden />
          <span>معاينة الملف</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5EFED] bg-white p-2.5">
      <button
        type="button"
        onClick={() =>
          onPreview({
            url: proxyUrl,
            kind: "image",
            title: item.title ?? "معاينة الصورة",
          })
        }
        aria-label="معاينة الصورة المرفقة"
        className="group relative overflow-hidden rounded-lg border border-[#E5EFED]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={proxyUrl}
          src={proxyUrl}
          alt={item.title ?? "مرفق التأهيل"}
          onError={() => setFailedUrl(proxyUrl)}
          className="size-24 object-cover"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white transition group-hover:bg-black/45">
          <Eye className="size-4" aria-hidden />
        </span>
      </button>
      <button
        type="button"
        onClick={() =>
          onPreview({
            url: proxyUrl,
            kind: "image",
            title: item.title ?? "معاينة الصورة",
          })
        }
        className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-[#F4FAF9] px-3.5 py-1.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
      >
        <Eye className="size-3.5" aria-hidden />
        <span>معاينة الصورة</span>
      </button>
    </div>
  );
}

export default function TeacherQualificationView({
  initialData,
  isFoundationCompleted = false,
  onGoToStep2,
}: TeacherQualificationViewProps) {
  const router = useRouter();
  const [data, setData] = useState<TeacherQualificationData | null>(initialData);
  const [mediaRevision, setMediaRevision] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeStepTitle, setActiveStepTitle] = useState<string | null>(null);
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget | null>(
    null,
  );
  const [stagedFiles, setStagedFiles] = useState<
    Partial<Record<FileTypeKey, File>>
  >({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [textDrafts, setTextDrafts] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const item of initialData?.items ?? []) {
      if (item.type && item.value) {
        initial[item.type] = item.value;
      }
    }
    return initial;
  });

  function closePreview() {
    setPreviewTarget((current) => {
      if (current?.revokeOnClose) {
        URL.revokeObjectURL(current.url);
      }
      return null;
    });
  }

  function openStagedFilePreview(file: File, title: string) {
    const lowerName = file.name.toLowerCase();
    const kind: PreviewTarget["kind"] =
      file.type === "application/pdf" || lowerName.endsWith(".pdf")
        ? "pdf"
        : file.type.startsWith("video/")
          ? "video"
          : file.type.startsWith("image/")
            ? "image"
            : "file";
    const url = URL.createObjectURL(file);
    setPreviewTarget((prev) => {
      if (prev?.revokeOnClose) URL.revokeObjectURL(prev.url);
      return { url, kind, title, revokeOnClose: true };
    });
  }

  useEffect(() => {
    if (!previewTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePreview();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [previewTarget]);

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

  const itemsByType = new Map<string, TeacherQualificationItem>();
  for (const item of data.items) {
    if (item.type) {
      itemsByType.set(item.type, item);
    }
  }

  const submittedCount = QUALIFICATION_REQUIREMENTS.filter((req) =>
    itemsByType.has(req.type),
  ).length;

  const overallStatusLabel = isAccepted
    ? (data.status_label ?? "معتمد")
    : data.status === "rejected"
      ? (data.status_label ?? "مرفوض")
      : submittedCount === 0
        ? "لم يرسل بعد"
        : "قيد المراجعة";

  const hasEditableItems = QUALIFICATION_REQUIREMENTS.some((spec) => {
    const existing = itemsByType.get(spec.type);
    return (
      existing?.status !== "accepted" && existing?.status !== "approved"
    );
  });

  const hasPendingChanges = QUALIFICATION_REQUIREMENTS.some((spec) => {
    const existing = itemsByType.get(spec.type);
    const itemAccepted =
      existing?.status === "accepted" || existing?.status === "approved";
    if (itemAccepted) return false;

    if (spec.kind === "file") {
      return Boolean(stagedFiles[spec.type as FileTypeKey]);
    }

    const draft = (textDrafts[spec.type] ?? "").trim();
    const current = (existing?.value ?? "").trim();
    return Boolean(draft) && draft !== current;
  });

  function handleSelectFile(spec: RequirementSpec, file: File | null) {
    if (!file) return;

    const fileError = validateFileForSpec(spec, file);
    if (fileError) {
      setFieldErrors((prev) => ({ ...prev, [spec.type]: fileError }));
      toast.error(`${spec.title}: ${fileError}`);
      return;
    }

    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[spec.type];
      return next;
    });
    setStagedFiles((prev) => ({
      ...prev,
      [spec.type as FileTypeKey]: file,
    }));
  }

  function clearStagedFile(type: FileTypeKey) {
    setStagedFiles((prev) => {
      const next = { ...prev };
      delete next[type];
      return next;
    });
  }

  async function handleSubmitAll(event: React.FormEvent) {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors: Record<string, string> = {};
    const queue: Array<{
      spec: RequirementSpec;
      existing?: TeacherQualificationItem;
      file?: File;
      value?: string;
    }> = [];

    for (const spec of QUALIFICATION_REQUIREMENTS) {
      const existing = itemsByType.get(spec.type);
      const itemAccepted =
        existing?.status === "accepted" || existing?.status === "approved";
      if (itemAccepted) continue;

      if (spec.kind === "file") {
        const file = stagedFiles[spec.type as FileTypeKey];
        if (file) {
          const err = validateFileForSpec(spec, file);
          if (err) {
            nextErrors[spec.type] = err;
          } else {
            queue.push({ spec, existing, file });
          }
        } else if (!existing || existing.status === "rejected") {
          nextErrors[spec.type] = `يرجى إرفاق ${spec.title}`;
        }
      } else {
        const value = (textDrafts[spec.type] ?? "").trim();
        const current = (existing?.value ?? "").trim();
        const needsInput =
          !spec.optional && (!existing || existing.status === "rejected");

        if (needsInput || (value && value !== current)) {
          const err = validateTextForSpec(spec, value);
          if (err) {
            nextErrors[spec.type] = err;
          } else if (value && (!existing || value !== current)) {
            queue.push({ spec, existing, value });
          }
        }
      }
    }

    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("يرجى استكمال وتصحيح الحقول المحددة أولاً");
      return;
    }

    if (queue.length === 0) {
      toast.error("لا توجد تعديلات جديدة للإرسال");
      return;
    }

    setIsSubmitting(true);
    let successCount = 0;

    for (const task of queue) {
      setActiveStepTitle(`جاري إرسال ${task.spec.title}...`);

      const onProgress = (progress: {
        chunkIndex: number;
        totalChunks: number;
        percentage: number;
      }) => {
        if (progress.totalChunks > 1) {
          setActiveStepTitle(
            `جاري إرسال ${task.spec.title} (الجزء ${progress.chunkIndex} من ${progress.totalChunks} - ${progress.percentage}%)...`,
          );
        }
      };

      const result =
        task.spec.kind === "file" && task.file
          ? task.existing
            ? await reuploadQualificationItem(
                task.existing.slug,
                task.file,
                task.spec.type as FileTypeKey,
                onProgress,
              )
            : await uploadQualificationItem(
                task.file,
                task.spec.type as FileTypeKey,
                onProgress,
              )
          : task.existing
            ? await resubmitQualificationTextItem(
                task.existing.slug,
                task.value ?? "",
              )
            : await submitQualificationTextItem(
                task.spec.type as TextTypeKey,
                task.value ?? "",
              );

      if (!result.success) {
        setFieldErrors((prev) => ({
          ...prev,
          [task.spec.type]: result.message,
        }));
        toast.error(`${task.spec.title}: ${result.message}`);
        break;
      }

      successCount += 1;
      if (task.spec.kind === "file") {
        clearStagedFile(task.spec.type as FileTypeKey);
      }
    }

    setActiveStepTitle(null);
    setIsSubmitting(false);

    if (successCount > 0) {
      toast.success(
        successCount === queue.length
          ? "تم إرسال جميع المتطلبات بنجاح"
          : `تم إرسال ${successCount} من ${queue.length} متطلبات`,
      );
      const fresh = await fetchTeacherQualification();
      if (fresh) {
        setData(fresh);
      }
      setMediaRevision((prev) => prev + 1);
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmitAll} className="flex flex-col gap-6">
      <div className="rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
              <Award className="size-3.5" aria-hidden />
              <span>مسار تأهيل المعلم</span>
            </span>
            {!isAccepted ? (
              <>
                <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                  متطلبات الاعتماد والتأهيل ({submittedCount} /{" "}
                  {QUALIFICATION_REQUIREMENTS.length})
                </h1>
                <p className="mt-1 text-sm text-white/85">
                  جهّز جميع المتطلبات الخمسة ثم اضغط زر الإرسال بالأسفل لإرسالها
                  بالتتابع للمراجعة.
                </p>
              </>
            ) : null}
          </div>
        </div>

        <div
          className={cn("mt-5 rounded-2xl border p-4", overallBadge.wrapper)}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                      submittedCount === 0 &&
                        !isAccepted &&
                        data.status !== "rejected"
                        ? "bg-[#F3F6F5] text-[#6B7280]"
                        : overallBadge.pill,
                    )}
                  >
                    {overallStatusLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#4B5563]">
                  {isAccepted
                    ? isFoundationCompleted
                      ? "تم اعتماد تأهيلك واجتياز مسار التأسيس بنجاح، ويمكنك الآن إضافة الطلاب ومتابعتهم."
                      : "تم اعتماد بيانات التأهيل بنجاح، استكمل الخطوة الثانية (مسار التأسيس) لتفعيل إضافة الطلاب ومتابعتهم."
                    : data.status === "rejected"
                      ? "يرجى مراجعة سبب الرفض في العناصر المرفوضة وتحديثها."
                      : "ارفع جميع المتطلبات أدناه، ويمكنك تعديل أي عنصر طالما لم يتم اعتماده نهائياً."}
                </p>
              </div>
            </div>

            {isAccepted && isFoundationCompleted ? (
              <Link
                href="/teacher/students"
                className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-primary/90 sm:self-center"
              >
                <UserPlus className="size-4" aria-hidden />
                <span>إضافة طلاب</span>
              </Link>
            ) : isAccepted ? (
              onGoToStep2 ? (
                <button
                  type="button"
                  onClick={onGoToStep2}
                  className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-primary/90 sm:self-center"
                >
                  <Award className="size-4" aria-hidden />
                  <span>الانتقال لمسار التأسيس</span>
                </button>
              ) : (
                <Link
                  href="/teacher/qualification?step=2"
                  className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-primary/90 sm:self-center"
                >
                  <Award className="size-4" aria-hidden />
                  <span>الانتقال لمسار التأسيس</span>
                </Link>
              )
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {QUALIFICATION_REQUIREMENTS.map((spec) => {
          const Icon = spec.icon;
          const existing = itemsByType.get(spec.type);
          const effectiveItemStatus =
            existing?.status === "pending" && data.status === "rejected"
              ? "rejected"
              : existing?.status === "pending" && isAccepted
                ? "accepted"
                : existing?.status;
          const itemAccepted =
            effectiveItemStatus === "accepted" || effectiveItemStatus === "approved";
          const itemRejected = effectiveItemStatus === "rejected";
          const badge = effectiveItemStatus
            ? getStatusBadge(effectiveItemStatus)
            : null;
          const itemStatusLabel =
            existing?.status === "pending" && data.status === "rejected"
              ? "مرفوض"
              : existing?.status === "pending" && isAccepted
                ? "معتمد"
                : existing?.status_label;
          const submittedLabel = existing
            ? formatDate(existing.submitted_at)
            : null;
          const stagedFile =
            spec.kind === "file"
              ? stagedFiles[spec.type as FileTypeKey]
              : undefined;
          const fieldError = fieldErrors[spec.type];

          return (
            <div
              key={spec.type}
              className={cn(
                "rounded-3xl border bg-white p-5 shadow-xs sm:p-6",
                fieldError || itemRejected
                  ? "border-rose-300"
                  : "border-[#E5EFED]",
              )}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8F6F4] text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[#171717]">
                      {spec.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      {spec.description}
                    </p>
                    {submittedLabel ? (
                      <p
                        suppressHydrationWarning
                        className="mt-1 text-[11px] text-[#6B7280]"
                      >
                        آخر تحديث: {submittedLabel}
                      </p>
                    ) : null}
                  </div>
                </div>

                <span
                  className={cn(
                    "self-start rounded-full px-3 py-1 text-xs font-bold sm:self-center",
                    badge ? badge.pill : "bg-[#F3F6F5] text-[#6B7280]",
                  )}
                >
                  {existing ? itemStatusLabel : "لم يُرسل بعد"}
                </span>
              </div>

              {existing ? (
                <QualificationItemPreview
                  item={existing}
                  mediaRevision={mediaRevision}
                  onPreview={setPreviewTarget}
                />
              ) : null}

              {itemRejected ? (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                  <p>
                    <span className="font-bold">سبب الرفض: </span>
                    <span>
                      {existing?.rejection_reason ??
                        "يرجى مراجعة البيانات وإعادة الإرسال."}
                    </span>
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-rose-700">
                    عدّل القيمة أو اختر ملفاً جديداً ثم اضغط «حفظ وإرسال المتطلبات»
                    لإعادة الإرسال.
                  </p>
                </div>
              ) : null}

              {!itemAccepted ? (
                spec.kind === "text" ? (
                  <div className="mt-4">
                    <input
                      type="text"
                      dir={spec.digitsOnly || spec.shortAddress ? "ltr" : "rtl"}
                      inputMode={spec.digitsOnly ? "numeric" : "text"}
                      maxLength={spec.maxLength}
                      value={textDrafts[spec.type] ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setFieldErrors((prev) => {
                          if (!prev[spec.type]) return prev;
                          const next = { ...prev };
                          delete next[spec.type];
                          return next;
                        });
                        setTextDrafts((prev) => ({
                          ...prev,
                          [spec.type]: spec.digitsOnly
                            ? raw.replace(/[^0-9]/g, "")
                            : spec.shortAddress
                              ? raw.replace(/[^A-Za-z0-9]/g, "").toUpperCase()
                              : raw,
                        }));
                      }}
                      disabled={isSubmitting}
                      placeholder={spec.placeholder}
                      className={cn(
                        "w-full rounded-2xl border bg-[#FAFDFC] px-4 py-2.5 text-sm text-[#171717] outline-none transition focus:border-primary focus:bg-white",
                        fieldError ? "border-rose-400" : "border-[#D9E5E3]",
                      )}
                    />
                    {fieldError ? (
                      <p className="mt-1.5 text-xs font-semibold text-rose-600">
                        {fieldError}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <div className="mt-4 flex flex-col gap-2">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] text-[#6B7280]">
                          {spec.hint}
                        </span>
                        {stagedFile ? (
                          <div className="inline-flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F6F4] px-3 py-1 text-xs font-bold text-primary">
                              <span className="max-w-[200px] truncate">
                                {stagedFile.name}
                              </span>
                              <span className="text-[10px] opacity-80">
                                ({formatFileSize(stagedFile.size)})
                              </span>
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() =>
                                  clearStagedFile(spec.type as FileTypeKey)
                                }
                                aria-label="إزالة الملف المختار"
                                className="hover:text-rose-600"
                              >
                                <X className="size-3.5" aria-hidden />
                              </button>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                openStagedFilePreview(stagedFile, spec.title)
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-[#F4FAF9] px-3 py-1 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
                            >
                              <Eye className="size-3.5" aria-hidden />
                              <span>معاينة</span>
                            </button>
                          </div>
                        ) : null}
                      </div>

                      <label className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-full border border-primary/30 bg-[#F4FAF9] px-4 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white sm:self-auto">
                        <UploadCloud className="size-3.5" aria-hidden />
                        <span>
                          {stagedFile
                            ? "تغيير الملف"
                            : existing
                              ? "اختيار ملف جديد"
                              : "اختيار ملف"}
                        </span>
                        <input
                          type="file"
                          accept={spec.accept}
                          disabled={isSubmitting}
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null;
                            handleSelectFile(spec, file);
                            e.target.value = "";
                          }}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    {fieldError ? (
                      <p className="text-xs font-semibold text-rose-600">
                        {fieldError}
                      </p>
                    ) : null}
                  </div>
                )
              ) : null}
            </div>
          );
        })}
      </div>

      {hasEditableItems ? (
        <div className="sticky bottom-4 z-10 flex flex-col items-center justify-between gap-3 rounded-3xl border border-primary/20 bg-white/95 p-4 shadow-[0_12px_36px_rgba(0,0,0,0.1)] backdrop-blur-md sm:flex-row">
          <div className="text-xs font-semibold text-[#4B5563]">
            {activeStepTitle ? (
              <span className="font-bold text-primary">{activeStepTitle}</span>
            ) : hasPendingChanges ? (
              <span>جاهز للإرسال التتابعي للمتطلبات المحددة.</span>
            ) : (
              <span>أدخل البيانات أو اختر الملفات المطلوبة لتفعيل الإرسال.</span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <BookLoader size="xs" showLabel={false} tone="inverse" label="جارٍ إرسال المتطلبات" />
                <span>جاري الإرسال...</span>
              </>
            ) : (
              <>
                <Send className="size-4" aria-hidden />
                <span>حفظ وإرسال المتطلبات</span>
              </>
            )}
          </button>
        </div>
      ) : null}

      {previewTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewTarget.title}
          onClick={closePreview}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-4xl flex-col gap-3 overflow-hidden rounded-3xl bg-white p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EEF4F3] pb-3">
              <h2 className="truncate text-base font-bold text-[#171717]">
                {previewTarget.title}
              </h2>
              <div className="flex items-center gap-2">
                <a
                  href={previewTarget.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E3E0] px-3 py-1.5 text-xs font-bold text-primary transition hover:bg-[#F4FAF9]"
                >
                  <span>فتح في تبويب جديد</span>
                  <ExternalLink className="size-3.5" aria-hidden />
                </a>
                <button
                  type="button"
                  onClick={closePreview}
                  aria-label="إغلاق المعاينة"
                  className="flex size-8 items-center justify-center rounded-full bg-[#F3F6F5] text-[#374151] transition hover:bg-[#E5EFED]"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
            </div>

            {previewTarget.kind === "image" ? (
              <div className="flex max-h-[78vh] items-center justify-center overflow-auto rounded-2xl bg-[#F7FAF9] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewTarget.url}
                  alt={previewTarget.title}
                  className="max-h-[74vh] w-auto max-w-full rounded-xl object-contain"
                />
              </div>
            ) : previewTarget.kind === "video" ? (
              <video
                controls
                autoPlay
                playsInline
                src={previewTarget.url}
                className="max-h-[78vh] w-full rounded-2xl bg-black"
              />
            ) : previewTarget.kind === "pdf" ? (
              <iframe
                src={previewTarget.url}
                title={previewTarget.title}
                className="h-[78vh] w-full rounded-2xl border border-[#E5EFED] bg-white"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 py-10 text-center text-sm text-[#4B5563]">
                <FileText className="size-10 text-primary" aria-hidden />
                <p>لا تتوفر معاينة مباشرة لهذا النوع، يمكنك فتحه في تبويب جديد.</p>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </form>
  );
}
