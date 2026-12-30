"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { fadeUp, staggerContainer } from "@/src/lib/motion";
import type { HomeContentMediaSection } from "../types";

type HeroSectionProps = {
  content?: HomeContentMediaSection | null;
};

export default function HeroSection({ content }: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!content) {
    return null;
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF8F0] via-[#FFF9F2] to-[#FFFDF9] py-5 md:py-5 lg:py-5">
      {/* Ambient background glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 start-[5%] size-72 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 end-[8%] size-80 rounded-full bg-[#FAD9B4]/45 blur-3xl"
      />

      {/* Subtle floating decorative accents */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : { y: [0, -12, 0], rotate: [0, 18, 0] }
          }
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-12 start-[8%] hidden size-5 rounded-lg border-2 border-primary/20 bg-primary/5 md:block"
        />
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : { y: [0, 10, 0], scale: [1, 1.2, 1] }
          }
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-14 start-[42%] hidden size-3.5 rounded-full bg-primary/20 md:block"
        />
        <motion.div
          animate={
            shouldReduceMotion ? undefined : { rotate: 360 }
          }
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          className="absolute top-10 end-[10%] hidden size-20 rounded-full border border-dashed border-primary/20 lg:block"
        />
      </div>

      <div className="relative z-10 container">
        <div className="flex flex-col-reverse items-center justify-between gap-6 md:flex-row md:gap-8 lg:gap-10">
          <motion.div
            className="flex max-w-[850px] flex-col items-center gap-4 text-center md:items-start md:gap-5 md:text-start"
            initial={shouldReduceMotion ? "visible" : "hidden"}
            animate="visible"
            variants={staggerContainer(0.12, 0.08)}
          >
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/85 px-4 py-1.5 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] backdrop-blur-xs sm:text-sm"
            >
              <Sparkles className="size-3.5 text-primary" strokeWidth={2} aria-hidden />
              <span>تعلّم • إبداع • تميّز</span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="text-[32px] font-bold leading-[1.3] tracking-tight text-[#171717] sm:text-[40px] lg:text-[50px]"
            >
              {content.title}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="max-w-[850px] text-base leading-relaxed text-[#525252] sm:text-lg md:text-[21px]"
            >
              {content.description}
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="flex w-full flex-row flex-wrap items-center justify-center gap-2.5 pt-1 sm:gap-3 md:w-auto md:justify-start md:gap-4"
            >
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
              >
                <Link
                  href="/bundle-products"
                  className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(0,128,117,0.22)] transition-shadow duration-200 hover:shadow-[0_10px_26px_rgba(0,128,117,0.34)] sm:px-6 sm:py-3 sm:text-base md:px-7 md:py-3.5 md:text-[17px]"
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
                      className="pointer-events-none absolute inset-y-0 start-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                    />
                  )}
                  <span className="relative z-10">استكشف المحتوى</span>
                  <ArrowLeft
                    className="relative z-10 size-4 transition-transform duration-200 group-hover:-translate-x-1 sm:size-5"
                    strokeWidth={2}
                    aria-hidden
                  />
                </Link>
              </motion.div>

              <motion.div
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
              >
                <Link
                  href="/register-your-interest"
                  className="group relative inline-flex items-center justify-center overflow-hidden rounded-full border border-black/80 bg-white/60 px-4 py-2.5 text-sm font-semibold text-[#171717] backdrop-blur-xs transition-all duration-300 hover:border-black hover:text-white hover:shadow-[0_8px_20px_rgba(0,0,0,0.12)] sm:px-6 sm:py-3 sm:text-base md:px-7 md:py-3.5 md:text-[17px]"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-black transition-transform duration-300 ease-out group-hover:translate-x-0"
                  />
                  <span className="relative z-10">تسجيل اهتمامك</span>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.7,
              delay: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex w-full max-w-[260px] items-center justify-center sm:max-w-[300px] md:max-w-[340px] lg:max-w-[380px]"
          >
            {/* Soft radial halo behind illustration */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-primary/15 via-[#FDE6C4]/50 to-transparent blur-2xl"
            />
            <motion.div
              animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10"
            >
              <Image
                src={content.image || "/hero.png"}
                alt={content.title}
                width={480}
                height={480}
                className="h-auto w-full object-contain drop-shadow-[0_20px_36px_rgba(0,0,0,0.08)]"
                priority
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
