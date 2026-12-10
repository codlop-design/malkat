"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { Swiper as SwiperType } from "swiper";
import { useEffect, useRef } from "react";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import Image from "next/image";
import Link from "next/link";

import type {
  CategoryFilterItem,
  CategoryFiltersProps,
} from "@/src/components/CategoryFilters";

import "swiper/css";

function isImageIcon(icon: string): boolean {
  const value = icon.trim();
  if (!value) return false;
  if (value.startsWith("/") || /^https?:\/\//i.test(value)) {
    return true;
  }
  return /\.(svg|png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(value);
}

function CategoryFilterIcon({ icon }: { icon: string }) {
  if (isImageIcon(icon)) {
    return (
      <Image
        src={icon}
        alt=""
        width={20}
        height={20}
        className="size-5 shrink-0 object-contain md:size-6"
        aria-hidden
        unoptimized
      />
    );
  }

  return (
    <span className="text-base leading-none md:text-lg" aria-hidden>
      {icon}
    </span>
  );
}

export default function CategoryFiltersClient<T extends string>({
  active,
  categories,
  getHref,
  ariaLabel = "تصفية",
}: CategoryFiltersProps<T>) {
  const shouldReduceMotion = useReducedMotion();
  const swiperRef = useRef<SwiperType | null>(null);
  const activeIndex = categories.findIndex((c) => c.id === active);

  useEffect(() => {
    if (activeIndex < 0 || !swiperRef.current) return;
    swiperRef.current.slideTo(activeIndex, 400);
  }, [activeIndex]);

  return (
    <div
      className="-mx-4 overflow-visible px-4 sm:mx-0 sm:px-0"
      dir="rtl"
      role="tablist"
      aria-label={ariaLabel}
    >
      <Swiper
        modules={[FreeMode]}
        dir="rtl"
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          if (activeIndex >= 0) swiper.slideTo(activeIndex, 0);
        }}
        slidesPerView="auto"
        spaceBetween={12}
        freeMode={{ enabled: true, momentum: true, momentumRatio: 0.6 }}
        speed={400}
        grabCursor
        watchOverflow
        className="category-filters-swiper overflow-visible!"
        breakpoints={{ 1024: { spaceBetween: 16 } }}
      >
        {categories.map(({ id, icon, label, count }: CategoryFilterItem<T>) => {
          const isActive = active === id;
          return (
            <SwiperSlide key={id} className="w-auto! py-1!">
              <motion.div
                whileHover={
                  shouldReduceMotion ? undefined : { y: -2, scale: 1.02 }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
              >
                <Link
                  href={getHref(id)}
                  scroll={false}
                  replace
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${label} (${count})`}
                  className={`relative flex shrink-0 items-center gap-2.5 overflow-hidden rounded-full border px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors duration-200 md:gap-3 md:px-5 md:py-2.5 md:text-base ${
                    isActive
                      ? "border-transparent text-white"
                      : "border-[#E5ECEA] bg-[#F7FAF9] text-[#333333] hover:border-primary/35 hover:bg-[#E8F6F4]/70 hover:text-primary hover:shadow-[0_6px_16px_rgba(0,128,117,0.08)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`category-filter-pill-${ariaLabel}`}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 30 }
                      }
                      className="absolute inset-0 z-0 rounded-full bg-primary bg-linear-to-l from-[#008075] to-[#006B62] shadow-[0_8px_20px_rgba(0,128,117,0.24)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5 md:gap-3">
                    <CategoryFilterIcon icon={icon} />
                    <span>{label}</span>
                    <span
                      className={`flex min-w-7 items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors duration-300 ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-white text-primary ring-1 ring-primary/15"
                      }`}
                    >
                      {count}
                    </span>
                  </span>
                </Link>
              </motion.div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}

