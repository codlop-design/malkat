import { ArrowLeft, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/src/lib/utils";
import type { HomeDiscoverItem } from "../types";

type ServiceCardProps = HomeDiscoverItem & {
  featured?: boolean;
  href: string;
};

export default function ServiceCard({
  title,
  description,
  image,
  featured = false,
  href,
}: ServiceCardProps) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col items-center justify-center gap-5 overflow-hidden rounded-[24px] px-6 py-8 text-center transition-all duration-300 hover:-translate-y-1.5 md:rounded-[28px]",
        featured
          ? "bg-[#008075] bg-linear-to-br from-[#008075] via-[#007369] to-[#0B4D47] px-7 py-10 text-white shadow-[0_20px_52px_rgba(0,128,117,0.28)] hover:shadow-[0_26px_64px_rgba(0,128,117,0.38)] md:py-12"
          : "border border-[#E5ECEA] bg-white text-[#1F1F1F] shadow-[0_8px_28px_rgba(14,63,58,0.06)] hover:border-primary/30 hover:bg-[#FAFDFC] hover:shadow-[0_18px_44px_rgba(0,128,117,0.12)]",
      )}
    >
      {/* Decorative rings on featured card */}
      {featured ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute -top-14 -end-14 size-44 rounded-full border border-white/15"
          >
            <div className="m-5 size-34 rounded-full border border-white/10" />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-16 -start-16 size-48 rounded-full bg-white/5 blur-2xl"
          />
        </>
      ) : null}

      {/* Hover shimmer sweep */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden",
          featured ? "via-white/25" : "via-[#D8F3EF]/60",
        )}
      />

      <Link
        href={href}
        className="absolute inset-0 z-10 rounded-[24px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:rounded-[28px]"
        aria-label={title}
      />

      {featured ? (
        <span className="relative z-1 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
          <Sparkles className="size-3.5" strokeWidth={2} aria-hidden />
          <span>الأكثر تميزاً</span>
        </span>
      ) : null}

      <div
        className={cn(
          "relative z-1 flex items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105",
          featured
            ? "size-20 bg-white shadow-[0_12px_28px_rgba(0,0,0,0.16)] ring-8 ring-white/15 md:size-24 md:rounded-3xl"
            : "size-16 bg-primary shadow-[0_8px_20px_rgba(0,128,117,0.22)] ring-8 ring-[#E8F6F4]",
        )}
      >
        <Image
          src={image}
          alt=""
          width={featured ? 44 : 28}
          height={featured ? 44 : 28}
          className={cn(
            "object-contain",
            featured ? "size-10 md:size-11" : "size-7 brightness-0 invert",
          )}
          aria-hidden
        />
      </div>

      <div className="relative z-1 flex flex-col items-center gap-2">
        <h3
          className={cn(
            "font-bold leading-snug",
            featured ? "text-xl text-white md:text-2xl" : "text-lg text-[#171717] sm:text-xl",
          )}
        >
          {title}
        </h3>
        <p
          className={cn(
            "leading-relaxed",
            featured ? "max-w-xs text-sm text-white/85 md:text-base" : "text-sm text-[#616161]",
          )}
        >
          {description}
        </p>
      </div>

      <span
        className={cn(
          "relative z-1 mt-1 inline-flex items-center gap-2 overflow-hidden rounded-full px-5 py-2 text-sm font-bold transition-all duration-300",
          featured
            ? "border border-white/80 bg-white text-primary shadow-md group-hover:border-white/40 group-hover:text-white"
            : "border border-primary/25 bg-[#F4FAF9] text-primary shadow-[0_2px_10px_rgba(0,128,117,0.06)] group-hover:border-primary group-hover:text-white group-hover:shadow-[0_8px_18px_rgba(0,128,117,0.22)]",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 -translate-x-full transition-transform duration-400 ease-out group-hover:translate-x-0",
            featured ? "bg-[#0B4D47]" : "bg-primary",
          )}
        />
        <span className="relative z-10">اكتشف الآن</span>
        <ArrowLeft
          className="relative z-10 size-4 transition-transform duration-200 group-hover:-translate-x-1"
          strokeWidth={2}
          aria-hidden
        />
      </span>
    </article>
  );
}
