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
    <article className="group relative flex h-full flex-col items-center justify-center overflow-hidden rounded-[20px] border border-white/15 bg-white/8 px-3.5 py-5 text-center backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-white/30 hover:bg-white/14 hover:shadow-[0_20px_48px_rgba(0,0,0,0.22)] sm:rounded-[24px] sm:px-6 sm:py-8 md:rounded-[28px] md:py-10">
      {/* Hover shimmer sweep */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-white/18 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
      />

      <div className="relative z-1 mb-3.5 flex size-12 items-center justify-center rounded-xl border border-white/25 bg-primary bg-linear-to-br from-[#008075] to-[#005E56] shadow-[0_10px_24px_rgba(0,0,0,0.2)] ring-4 ring-white/10 transition-transform duration-300 group-hover:scale-105 sm:mb-5 sm:size-16 sm:rounded-2xl sm:ring-6">
        {icon ? (
          <Image
            src={icon}
            alt=""
            width={30}
            height={30}
            className="size-6 object-contain sm:size-7.5"
            aria-hidden
          />
        ) : (
          <FallbackIcon
            className="size-6 text-white sm:size-7.5"
            strokeWidth={1.8}
            aria-hidden
          />
        )}
      </div>

      <p className="relative z-1 text-2xl font-black tracking-tight text-white sm:text-3xl md:text-4xl lg:text-[42px]">
        <CountUp
          end={count}
          prefix="+"
          duration={2.5}
          separator=","
          enableScrollSpy
          scrollSpyOnce
        />
      </p>

      <span
        aria-hidden
        className="relative z-1 my-3 block h-0.5 w-7 rounded-full bg-[#8CE9DF]/55 transition-all duration-300 group-hover:w-14 group-hover:bg-[#8CE9DF] sm:my-4 sm:w-8"
      />

      <h3 className="relative z-1 mt-1 text-sm font-bold text-white sm:text-lg md:text-xl">
        {title}
      </h3>

      {content ? (
        <p className="relative z-1 mt-2.5 text-xs leading-[1.8] text-white/75 sm:mt-3.5 sm:text-sm md:text-base">
          {content}
        </p>
      ) : null}
    </article>
  );
}
