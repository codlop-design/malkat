"use client";

import { Share2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import ShareModal from "@/src/components/ShareModal";
import { buildShareUrl } from "@/src/lib/share";
import { cn } from "@/src/lib/utils";

type ShareButtonProps = {
  url: string;
  title?: string;
  className?: string;
  iconClassName?: string;
  label?: string;
};

export default function ShareButton({
  url,
  title = "",
  className,
  iconClassName,
  label = "مشاركة",
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState(url);

  useEffect(() => {
    setShareUrl(buildShareUrl(url));
  }, [url]);

  const handleClick = useCallback(async () => {
    const resolvedUrl = buildShareUrl(url);
    setShareUrl(resolvedUrl);

    if (
      typeof navigator !== "undefined" &&
      navigator.share &&
      window.matchMedia("(max-width: 767px)").matches
    ) {
      try {
        await navigator.share({ title, url: resolvedUrl });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    setOpen(true);
  }, [title, url]);

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "flex items-center justify-center transition-colors",
          className,
        )}
        aria-label={label}
      >
        <Share2
          className={cn("size-5", iconClassName)}
          strokeWidth={1.5}
        />
      </button>

      <ShareModal
        open={open}
        onClose={() => setOpen(false)}
        url={shareUrl}
        title={title}
      />
    </>
  );
}
