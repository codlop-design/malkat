"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

import ImpactStatCard from "@/src/features/about/components/ImpactStatCard";
import type { ImpactBlock } from "@/src/features/about/types";
import {
  fadeUp,
  motionViewport,
  staggerContainer,
} from "@/src/lib/motion";

type ImpactSectionProps = {
  impact?: ImpactBlock | null;
};

export default function ImpactSection({ impact }: ImpactSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!impact?.items?.length) {
    return null;
  }

  const iconSrc =
    typeof impact.icon === "string" && impact.icon.trim()
      ? impact.icon
      : "/impact.svg";

  return (
    <section className="relative overflow-hidden bg-[#0B3B36] bg-linear-to-br from-[#0F524B] via-[#0B3B36] to-[#072925] py-16 text-white md:py-22">
      {/* Ambient decorative glows & subtle rings */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 start-[8%] size-72 rounded-full bg-[#22B5A7]/18 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 end-[8%] size-80 rounded-full bg-[#008075]/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 end-[12%] hidden size-56 rounded-full border border-white/8 lg:block"
      />

      <div className="relative z-10 container">
        <motion.header
          className="mx-auto mb-14 flex max-w-3xl flex-col items-center gap-5 text-center md:mb-16"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.1, 0.04)}
        >
          <motion.div
            variants={fadeUp}
            className="flex size-16 items-center justify-center rounded-2xl bg-white shadow-[0_12px_28px_rgba(0,0,0,0.2)] ring-8 ring-white/15"
          >
            <Image
              src={iconSrc}
              alt=""
              width={36}
              height={36}
              className="size-9 object-contain"
              unoptimized={iconSrc.startsWith("http")}
            />
          </motion.div>

          <motion.h2
            variants={fadeUp}
            className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl lg:text-4xl"
          >
            {impact.title}
          </motion.h2>

          <motion.span
            aria-hidden
            variants={fadeUp}
            className="h-1 w-14 rounded-full bg-linear-to-r from-[#8CE9DF]/40 via-[#8CE9DF] to-[#8CE9DF]/40"
          />

          <motion.p
            variants={fadeUp}
            className="mt-1 max-w-2xl text-base leading-[1.95] text-white/80 md:text-lg"
          >
            {impact.content}
          </motion.p>
        </motion.header>

        <motion.div
          className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4 lg:gap-6"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.1, 0.12)}
        >
          {impact.items.map((item, index) => (
            <motion.div key={item.title} variants={fadeUp}>
              <ImpactStatCard {...item} index={index} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
