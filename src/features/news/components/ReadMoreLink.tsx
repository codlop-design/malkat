import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type ReadMoreLinkProps = {
  href: string;
  variant?: "text" | "pill";
  className?: string;
};

export default function ReadMoreLink({
  href,
  variant = "text",
  className = "",
}: ReadMoreLinkProps) {
  if (variant === "pill") {
    return (
      <Link
        href={href}
        className={`group/readmore relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full border border-primary/30 bg-white px-6 py-2.5 text-sm font-bold text-primary transition-all duration-200 hover:border-primary hover:bg-[#E8F6F4] active:scale-[0.98] ${className}`}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-[#D8F3EF]/75 to-transparent opacity-0 transition-all duration-600 ease-out group-hover/readmore:translate-x-[280%] group-hover/readmore:opacity-100 motion-reduce:hidden"
        />
        <span className="relative z-10">قراءة المزيد</span>
        <ArrowLeft
          className="relative z-10 size-4 transition-transform duration-200 group-hover/readmore:-translate-x-1"
          strokeWidth={2}
          aria-hidden
        />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={`group/readmore relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(0,128,117,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#006B62] hover:shadow-[0_12px_28px_rgba(0,128,117,0.34)] active:scale-[0.98] md:text-base ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-white/30 to-transparent opacity-0 transition-all duration-600 ease-out group-hover/readmore:translate-x-[280%] group-hover/readmore:opacity-100 motion-reduce:hidden"
      />
      <span className="relative z-10">قراءة المزيد</span>
      <ArrowLeft
        className="relative z-10 size-4 transition-transform duration-200 group-hover/readmore:-translate-x-1"
        strokeWidth={2}
        aria-hidden
      />
    </Link>
  );
}
