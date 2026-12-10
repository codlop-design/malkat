"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";

import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

export default function StartJourney() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#0B3B36] bg-linear-to-br from-[#0F524B] via-[#0B3B36] to-[#072925] py-16 text-white md:py-20">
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
        className="pointer-events-none absolute -top-16 end-[10%] hidden size-52 rounded-full border border-white/10 sm:block"
      >
        <div className="m-6 size-40 rounded-full border border-white/8" />
      </div>

      <div className="relative z-10 container">
        <motion.div
          className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.1, 0.04)}
        >
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-[#8CE9DF] backdrop-blur-md sm:text-sm"
          >
            <Sparkles className="size-3.5" strokeWidth={2} aria-hidden />
            <span>ابدأ رحلتك التعليمية اليوم</span>
          </motion.span>

          <motion.h2
            variants={fadeUp}
            className="mt-1 text-2xl font-bold tracking-tight text-white md:text-3xl lg:text-4xl"
          >
            نبني معاً مستقبلاً أفضل
          </motion.h2>

          <motion.span
            aria-hidden
            variants={fadeUp}
            className="h-1 w-14 rounded-full bg-linear-to-r from-[#8CE9DF]/40 via-[#8CE9DF] to-[#8CE9DF]/40"
          />

          <motion.p
            variants={fadeUp}
            className="max-w-2xl text-base leading-[1.9] text-white/82 md:text-lg"
          >
            انضم إلى أكثر من 1300 أسرة تثق في نبضة لتعليم أطفالها بطريقة ممتعة
            وآمنة ومؤثرة.
          </motion.p>

          <motion.div variants={fadeUp} className="pt-2">
            <motion.div
              whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
            >
              <Link
                href="/register-your-interest"
                className="group relative inline-flex min-w-[240px] items-center justify-center gap-2.5 overflow-hidden rounded-full bg-white px-8 py-3.5 text-base font-bold text-primary shadow-[0_12px_28px_rgba(0,0,0,0.22)] transition-shadow duration-200 hover:shadow-[0_16px_34px_rgba(0,0,0,0.3)] sm:min-w-[280px]"
              >
                {!shouldReduceMotion && (
                  <motion.span
                    aria-hidden
                    initial={{ x: "-120%" }}
                    animate={{ x: ["-120%", "220%"] }}
                    transition={{
                      duration: 1.1,
                      repeat: Infinity,
                      repeatDelay: 4,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute inset-y-0 start-0 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-primary/15 to-transparent"
                  />
                )}
                <span className="relative z-10">سجل اهتمامك</span>
                <ArrowLeft
                  className="relative z-10 size-4.5 transition-transform duration-200 group-hover:-translate-x-1"
                  strokeWidth={2}
                  aria-hidden
                />
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
