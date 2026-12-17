"use client";

import { Eye, ExternalLink, FileText, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type SelectedMediaPreviewProps = {
  file: File;
  type: string;
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function SelectedMediaPreview({
  file,
  type,
}: SelectedMediaPreviewProps) {
  const [isOpen, setIsOpen] = useState(false);

  const lowerName = file.name.toLowerCase();
  const isImage = type === "image" || file.type.startsWith("image/");
  const isVideo = type === "video" || file.type.startsWith("video/");
  const isAudio = type === "audio" || file.type.startsWith("audio/");
  const isPdf =
    file.type === "application/pdf" || lowerName.endsWith(".pdf");

  const previewUrl = useMemo(() => URL.createObjectURL(file), [file]);

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#d8e0dd] bg-white px-3.5 py-2.5 text-xs text-[#34413e]">
        <div className="flex min-w-0 items-center gap-2">
          <FileText className="size-4 shrink-0 text-primary" aria-hidden />
          <span className="truncate font-semibold">{file.name}</span>
          <span className="shrink-0 text-[#69726f]">
            ({formatFileSize(file.size)})
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/30 bg-[#F4FAF9] px-3.5 py-1.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
        >
          <Eye className="size-3.5" aria-hidden />
          <span>معاينة</span>
        </button>
      </div>

      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`معاينة ${file.name}`}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative flex w-full max-w-4xl flex-col gap-3 overflow-hidden rounded-3xl bg-white p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EEF4F3] pb-3">
              <h2 className="truncate text-base font-bold text-[#171717]">
                {file.name}
              </h2>
              <div className="flex items-center gap-2">
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E3E0] px-3 py-1.5 text-xs font-bold text-primary transition hover:bg-[#F4FAF9]"
                >
                  <span>فتح في تبويب جديد</span>
                  <ExternalLink className="size-3.5" aria-hidden />
                </a>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="إغلاق المعاينة"
                  className="flex size-8 items-center justify-center rounded-full bg-[#F3F6F5] text-[#374151] transition hover:bg-[#E5EFED]"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
            </div>

            {isImage ? (
              <div className="flex max-h-[78vh] items-center justify-center overflow-auto rounded-2xl bg-[#F7FAF9] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt={file.name}
                  className="max-h-[74vh] w-auto max-w-full rounded-xl object-contain"
                />
              </div>
            ) : isVideo ? (
              <video
                controls
                autoPlay
                playsInline
                src={previewUrl}
                className="max-h-[78vh] w-full rounded-2xl bg-black"
              />
            ) : isAudio ? (
              <div className="rounded-2xl bg-[#F7FAF9] p-6">
                <audio controls autoPlay src={previewUrl} className="w-full" />
              </div>
            ) : isPdf ? (
              <iframe
                src={previewUrl}
                title={file.name}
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
    </>
  );
}
