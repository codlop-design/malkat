"use client";

import Image from "next/image";
import {
  Clock,
  GraduationCap,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import CountUp from "react-countup";

import type { ImpactItem } from "@/src/features/about/types";

const FALLBACK_ICONS: LucideIcon[] = [GraduationCap, User, Clock, Users];

type ImpactStatCardProps = ImpactItem & {
  index: number;
};

export default function ImpactStatCard({
  icon,
  count,
  title,
  content,
  index,
}: ImpactStatCardProps) {
  const FallbackIcon = FALLBACK_ICONS[index % FALLBACK_ICONS.length] ?? User;

  return (
    <article className="group relative flex h-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/12 bg-white/6 px-3 py-4 text-center backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/12 hover:shadow-[0_14px_32px_rgba(0,0,0,0.2)] sm:px-4 sm:py-5">
      {/* Hover shimmer sweep */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-white/18 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
      />

      <div className="relative z-1 mb-2.5 flex size-10 items-center justify-center rounded-xl border border-white/20 bg-primary bg-linear-to-br from-[#008075] to-[#005E56] shadow-[0_8px_18px_rgba(0,0,0,0.18)] ring-2 ring-white/10 transition-transform duration-300 group-hover:scale-105 sm:size-11">
        {icon ? (
          <Image
            src={icon}
            alt=""
            width={22}
            height={22}
            className="size-5 object-contain sm:size-5.5"
            aria-hidden
          />
        ) : (
          <FallbackIcon
            className="size-5 text-white sm:size-5.5"
            strokeWidth={1.8}
            aria-hidden
          />
        )}
      </div>

      <p className="relative z-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
        <CountUp
          end={count}
          prefix="+"
          duration={2.5}
          separator=","
          enableScrollSpy
          scrollSpyOnce
        />
      </p>

      <h3 className="relative z-1 mt-1 text-xs font-semibold text-white/90 sm:text-sm">
        {title}
      </h3>

      {content ? (
        <p className="relative z-1 mt-1 line-clamp-2 text-[11px] leading-snug text-white/70">
          {content}
        </p>
      ) : null}
    </article>
  );
}
