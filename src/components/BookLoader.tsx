import { cn } from "@/src/lib/utils";

type BookLoaderProps = {
  label?: string;
  size?: "xs" | "sm" | "md" | "lg";
  showLabel?: boolean;
  tone?: "brand" | "inverse";
  className?: string;
};

const sizeClasses = {
  xs: "size-3.5 border-[1.5px]",
  sm: "size-4 border-2",
  md: "size-6 border-2",
  lg: "size-8 border-2",
} as const;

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
        "inline-flex max-w-full items-center justify-center",
        size === "xs" ? "flex-row gap-0" : "flex-col gap-3",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block shrink-0 animate-spin rounded-full motion-reduce:animate-none",
          sizeClasses[size],
          tone === "inverse"
            ? "border-white/35 border-t-white"
            : "border-primary/25 border-t-primary",
        )}
      />
      {showLabel ? (
        <span
          className={cn(
            "text-sm font-medium",
            tone === "inverse" ? "text-white/90" : "text-[#52635c]",
          )}
        >
          {label}
        </span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );
}
