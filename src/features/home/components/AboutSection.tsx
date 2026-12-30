"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { motionViewport, staggerContainer } from "@/src/lib/motion";
import type { HomeContentMediaSection } from "../types";

const slideInFromStart = {
  hidden: { opacity: 0, x: 56 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
  },
};

type AboutSectionProps = {
  content?: HomeContentMediaSection | null;
};

export default function AboutSection({ content }: AboutSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!content) {
    return null;
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FAFDFC] via-white to-[#F7FAF9] py-6 md:py-8">
      {/* Subtle ambient background glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 end-[8%] size-64 rounded-full bg-primary/8 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 start-[6%] size-72 rounded-full bg-[#FAD9B4]/25 blur-3xl"
      />

      <div className="relative z-10 container">
        <div className="grid items-center gap-8 md:grid-cols-[1.25fr_0.75fr] md:gap-10 lg:gap-12">
          <motion.div
            className="order-2 flex w-full max-w-[740px] flex-col items-center gap-5 text-center md:order-1 md:items-start md:text-right"
            initial={shouldReduceMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={motionViewport}
            variants={staggerContainer(0.15, 0.05)}
          >
            <motion.span
              variants={slideInFromStart}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/15 bg-white/85 px-4 py-1.5 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] backdrop-blur-xs sm:text-sm"
            >
              <Sparkles className="size-3.5 text-primary" strokeWidth={2} aria-hidden />
              <span>من نحن</span>
            </motion.span>

            <motion.div variants={slideInFromStart} className="space-y-3">
              <h2 className="text-[32px] font-bold leading-[1.3] tracking-tight text-[#171717] sm:text-[40px] lg:text-[50px]">
                {content.title}
              </h2>
              <span
                aria-hidden
                className="mx-auto block h-1 w-12 rounded-full bg-gradient-to-l from-primary to-primary/40 md:mx-0"
              />
            </motion.div>

            <motion.p
              variants={slideInFromStart}
              className="text-base leading-relaxed text-[#525252] sm:text-lg md:text-[21px]"
            >
              {content.description}
            </motion.p>

            <motion.div variants={slideInFromStart} className="pt-2">
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
              >
                <Link
                  href="/about"
                  className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-primary/25 bg-white px-5 py-2.5 text-base font-semibold text-primary shadow-[0_6px_18px_rgba(0,128,117,0.08)] transition-all duration-300 hover:border-primary hover:text-white hover:shadow-[0_10px_24px_rgba(0,128,117,0.22)]"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-primary transition-transform duration-300 ease-out group-hover:translate-x-0"
                  />
                  <span className="relative z-10">اعرف المزيد</span>
                  <span className="relative z-10 flex size-7 items-center justify-center rounded-full bg-[#E8F6F4] text-primary transition-colors duration-300 group-hover:bg-white/20 group-hover:text-white">
                    <ArrowLeft
                      className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                      strokeWidth={2}
                      aria-hidden
                    />
                  </span>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: -64, scale: 0.96 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={motionViewport}
            transition={{
              duration: 0.7,
              delay: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative order-1 mx-auto w-full max-w-[360px] md:order-2 lg:max-w-[400px]"
          >
            {/* Decorative soft frame behind image */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-3 rounded-[32px] border border-dashed border-primary/20"
            />
            <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-tr from-[#E8F6F4] via-white to-[#FFF8F0] p-3 shadow-[0_20px_54px_rgba(14,63,58,0.1)] ring-1 ring-primary/10 sm:p-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-[20px]">
                <Image
                  src={content.image}
                  alt={content.title}
                  fill
                  sizes="(max-width: 768px) 380px, 420px"
                  className="object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
