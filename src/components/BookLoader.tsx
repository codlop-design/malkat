/*
 * From Uiverse.io by vk-uiux - https://uiverse.io/vk-uiux/grumpy-dolphin-30
 * MIT License, Copyright (c) vk-uiux (Vishal Kumar)
 */
import { cn } from "@/src/lib/utils";

type BookLoaderProps = {
  label?: string;
  size?: "xs" | "sm" | "md" | "lg";
  showLabel?: boolean;
  tone?: "brand" | "inverse";
  className?: string;
};

export default function BookLoader({
  label = "جارٍ التحميل…",
  size = "md",
  showLabel = true,
  tone = "brand",
  className,
}: BookLoaderProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn(
        "flip-loader-status",
        `flip-loader-status--${size}`,
        `flip-loader-status--${tone}`,
        className,
      )}
    >
      <span className="flip-loader" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <span className="flip-loader__sheet" key={index} />
        ))}
      </span>
      {showLabel ? (
        <span className="flip-loader__label">{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );
}
