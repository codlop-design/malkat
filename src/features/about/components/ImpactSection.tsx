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
    <section className="relative overflow-hidden bg-[#0B3B36] bg-linear-to-br from-[#0F524B] via-[#0B3B36] to-[#072925] py-8 text-white md:py-10">
      {/* Ambient decorative glows & subtle rings */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 start-[8%] size-64 rounded-full bg-[#22B5A7]/18 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 end-[8%] size-72 rounded-full bg-[#008075]/25 blur-3xl"
      />

      <div className="relative z-10 container">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <motion.header
            className="flex flex-col items-center gap-2.5 text-center lg:max-w-[380px] lg:shrink-0 lg:items-start lg:text-start xl:max-w-[420px]"
            initial={shouldReduceMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={motionViewport}
            variants={staggerContainer(0.1, 0.04)}
          >
            <motion.div variants={fadeUp} className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-[0_8px_20px_rgba(0,0,0,0.18)] ring-4 ring-white/15">
                <Image
                  src={iconSrc}
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 object-contain"
                  unoptimized={iconSrc.startsWith("http")}
                />
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                {impact.title}
              </h2>
            </motion.div>

            <motion.p
              variants={fadeUp}
              className="max-w-xl text-sm leading-relaxed text-white/80 md:text-base"
            >
              {impact.content}
            </motion.p>
          </motion.header>

          <motion.div
            className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
            initial={shouldReduceMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={motionViewport}
            variants={staggerContainer(0.08, 0.08)}
          >
            {impact.items.map((item, index) => (
              <motion.div key={item.title} variants={fadeUp}>
                <ImpactStatCard {...item} index={index} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
