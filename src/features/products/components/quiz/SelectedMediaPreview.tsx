"use client";

import { useEffect, useMemo } from "react";

type SelectedMediaPreviewProps = {
  file: File;
  type: string;
};

export function SelectedMediaPreview({
  file,
  type,
}: SelectedMediaPreviewProps) {
  const isImage = type === "image" || file.type.startsWith("image/");
  const isVideo = type === "video" || file.type.startsWith("video/");

  const previewUrl = useMemo(
    () => (isImage || isVideo ? URL.createObjectURL(file) : null),
    [file, isImage, isVideo],
  );

  useEffect(() => {
    if (!previewUrl) return;
    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!previewUrl) return null;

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

  return null;
}
