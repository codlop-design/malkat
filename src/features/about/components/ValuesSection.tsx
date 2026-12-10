"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";

import ValueCard from "@/src/features/about/components/ValueCard";
import {
  fadeUp,
  motionViewport,
  staggerContainer,
} from "@/src/lib/motion";
import { cn } from "@/src/lib/utils";
import type { AboutValuesBlock } from "@/src/features/about/types";

import "swiper/css";

type ValuesSectionProps = {
  valuesBlock?: AboutValuesBlock | null;
  className?: string;
};

export default function ValuesSection({
  valuesBlock,
  className,
}: ValuesSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!valuesBlock?.items?.length) {
    return null;
  }

  return (
    <section
      className={cn(
        "relative overflow-hidden bg-linear-to-b from-[#F4FAF9] via-[#FAFDFC] to-white py-16 md:py-22",
        className,
      )}
    >
      {/* Ambient decorative glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 start-[8%] size-72 rounded-full bg-primary/8 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 end-[8%] size-80 rounded-full bg-[#FAD9B4]/25 blur-3xl"
      />

      <div className="relative z-10 container">
        <motion.header
          className="mx-auto mb-12 flex max-w-3xl flex-col items-center gap-3.5 text-center md:mb-14"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.1, 0.04)}
        >
          <motion.div
            variants={fadeUp}
            className="flex size-16 items-center justify-center rounded-2xl border border-primary/15 bg-white shadow-[0_10px_28px_rgba(0,128,117,0.1)] ring-8 ring-[#E8F6F4]/70"
          >
            <Image
              src={valuesBlock.icon || "/vallues.svg"}
              alt=""
              width={36}
              height={36}
              className="size-9 object-contain"
            />
          </motion.div>

          <motion.h2
            variants={fadeUp}
            className="mt-2 text-2xl font-bold tracking-tight text-[#171717] md:text-3xl lg:text-4xl"
          >
            {valuesBlock.title}
          </motion.h2>

          <motion.span
            aria-hidden
            variants={fadeUp}
            className="h-1 w-14 rounded-full bg-linear-to-r from-primary/50 via-primary to-primary/50"
          />

          <motion.p
            variants={fadeUp}
            className="max-w-2xl text-base leading-[1.85] text-[#525252] md:text-lg"
          >
            {valuesBlock.content}
          </motion.p>
        </motion.header>

        <motion.div
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={fadeUp}
          className="-mx-5 overflow-hidden ps-5 md:mx-0 md:ps-0"
        >
          <Swiper
            speed={500}
            spaceBetween={16}
            slidesPerView={1.2}
            breakpoints={{
              480: { slidesPerView: 1.5, spaceBetween: 16 },
              640: { slidesPerView: 2, spaceBetween: 20 },
              1024: { slidesPerView: 3, spaceBetween: 24 },
              1280: { slidesPerView: 4, spaceBetween: 24 },
            }}
            className="values-swiper overflow-visible! py-3!"
          >
            {valuesBlock.items.map((value, index) => (
              <SwiperSlide key={value.title} className="h-auto!">
                <ValueCard
                  index={index}
                  title={value.title}
                  description={value.content}
                  iconSrc={value.icon}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </motion.div>
      </div>
    </section>
  );
}
