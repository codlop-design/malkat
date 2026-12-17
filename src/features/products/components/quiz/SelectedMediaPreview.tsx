"use client";

import { ExternalLink, FileText } from "lucide-react";
import { useEffect, useMemo } from "react";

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

  if (isImage) {
    return (
      <div className="mt-3 overflow-hidden rounded-xl border border-[#d8e0dd] bg-white p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewUrl}
          alt={file.name}
          className="max-h-64 w-full rounded-lg object-contain"
        />
      </div>
    );
  }

  if (isVideo) {
    return (
      <div className="mt-3 overflow-hidden rounded-xl border border-[#d8e0dd] bg-black">
        <video
          controls
          playsInline
          preload="metadata"
          src={previewUrl}
          className="max-h-64 w-full"
        />
      </div>
    );
  }

  if (isAudio) {
    return (
      <div className="mt-3 rounded-xl border border-[#d8e0dd] bg-white p-3">
        <audio
          controls
          preload="metadata"
          src={previewUrl}
          className="w-full"
        />
      </div>
    );
  }

  if (isPdf) {
    return (
      <div className="mt-3 flex flex-col gap-2 rounded-xl border border-[#d8e0dd] bg-white p-2.5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#34413e]">
          <span className="truncate font-semibold">{file.name}</span>
          <a
            href={previewUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-bold text-primary hover:underline"
          >
            <span>فتح في تبويب جديد</span>
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </div>
        <iframe
          src={previewUrl}
          title={file.name}
          className="h-72 w-full rounded-lg border border-[#d8e0dd] bg-white"
        />
      </div>
    );
  }

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#d8e0dd] bg-white px-3.5 py-2.5 text-xs text-[#34413e]">
      <div className="flex min-w-0 items-center gap-2">
        <FileText className="size-4 shrink-0 text-primary" aria-hidden />
        <span className="truncate font-semibold">{file.name}</span>
        <span className="shrink-0 text-[#69726f]">
          ({formatFileSize(file.size)})
        </span>
      </div>
      <a
        href={previewUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex shrink-0 items-center gap-1 font-bold text-primary hover:underline"
      >
        <span>معاينة / فتح</span>
        <ExternalLink className="size-3.5" aria-hidden />
      </a>
    </div>
  );
}
