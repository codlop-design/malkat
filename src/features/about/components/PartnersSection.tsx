"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Handshake } from "lucide-react";

import {
  fadeUp,
  motionViewport,
  staggerContainer,
} from "@/src/lib/motion";
import type { AboutPartnersBlock } from "@/src/features/about/types";

type PartnersSectionProps = {
  partners?: AboutPartnersBlock | null;
};

export default function PartnersSection({ partners }: PartnersSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!partners) {
    return null;
  }

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#FAF7F2] via-[#F7F2EA] to-white py-14 md:py-20">
      <div className="container">
        <motion.div
          className="relative mx-auto max-w-4xl overflow-hidden rounded-[28px] border border-[#E7DFD3] bg-white/95 px-6 py-12 shadow-[0_20px_54px_rgba(14,63,58,0.08)] backdrop-blur-md sm:px-12 md:rounded-[32px] md:py-16"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.1, 0.05)}
        >
          {/* Decorative ambient glows & rings */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 -start-20 size-56 rounded-full bg-primary/10 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-20 -end-20 size-64 rounded-full bg-[#FAD9B4]/40 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-12 -end-12 hidden size-40 rounded-full border border-primary/10 sm:block"
          >
            <div className="m-5 size-30 rounded-full border border-primary/10" />
          </div>

          <div className="relative z-10 flex flex-col items-center gap-4 text-center">
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-[#F4FAF9] px-4 py-1.5 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] sm:text-sm"
            >
              <Handshake className="size-4 text-primary" strokeWidth={2} aria-hidden />
              <span>شركاؤنا</span>
            </motion.span>

            <motion.h2
              variants={fadeUp}
              className="mt-1 text-2xl font-bold tracking-tight text-[#171717] md:text-3xl lg:text-[36px]"
            >
              {partners.title}
            </motion.h2>

            <motion.span
              aria-hidden
              variants={fadeUp}
              className="h-1 w-14 rounded-full bg-linear-to-r from-primary/50 via-primary to-primary/50"
            />

            {partners.sub_title ? (
              <motion.p
                variants={fadeUp}
                className="max-w-2xl text-base leading-[1.85] text-[#525252] md:text-lg"
              >
                {partners.sub_title}
              </motion.p>
            ) : null}

            {partners.content ? (
              <motion.p
                variants={fadeUp}
                className="mt-1 max-w-2xl rounded-2xl border border-[#EFE7DA] bg-[#FCF9F4] px-5 py-3 text-sm font-semibold leading-relaxed text-[#2B2B2B] md:text-base"
              >
                {partners.content}
              </motion.p>
            ) : null}

            <motion.div variants={fadeUp} className="pt-3">
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
              >
                <Link
                  href="/request-partnership"
                  className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-primary px-8 py-3.5 text-base font-semibold text-white shadow-[0_8px_22px_rgba(0,128,117,0.24)] transition-shadow duration-200 hover:shadow-[0_12px_28px_rgba(0,128,117,0.34)]"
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
                      className="pointer-events-none absolute inset-y-0 start-0 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/25 to-transparent"
                    />
                  )}
                  <span className="relative z-10">اطلب شراكة</span>
                  <ArrowLeft
                    className="relative z-10 size-5 transition-transform duration-200 group-hover:-translate-x-1"
                    strokeWidth={2}
                    aria-hidden
                  />
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
