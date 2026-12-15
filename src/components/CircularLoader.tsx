import { cn } from "@/src/lib/utils";

type CircularLoaderProps = {
  size?: "xs" | "sm" | "md";
  className?: string;
  label?: string;
};

const sizeClasses = {
  xs: "size-3.5 border-[1.5px]",
  sm: "size-4 border-2",
  md: "size-5 border-2",
} as const;

export default function CircularLoader({
  size = "sm",
  className,
  label,
}: CircularLoaderProps) {
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-block shrink-0 animate-spin rounded-full border-current border-e-transparent motion-reduce:animate-none",
        sizeClasses[size],
        className,
      )}
    />
  );
}
