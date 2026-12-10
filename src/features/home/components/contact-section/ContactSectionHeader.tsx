"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";

import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

export default function ContactSectionHeader() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="mx-auto mb-12 flex max-w-2xl flex-col items-center gap-3.5 text-center md:mb-14"
      initial={shouldReduceMotion ? "visible" : "hidden"}
      whileInView="visible"
      viewport={motionViewport}
      variants={staggerContainer(0.1, 0)}
    >
      <motion.span
        variants={fadeUp}
        className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/90 px-4 py-1.5 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] backdrop-blur-xs sm:text-sm"
      >
        <MessageCircle className="size-4 text-primary" strokeWidth={2} aria-hidden />
        <span>تواصل معنا</span>
      </motion.span>

      <motion.h2
        variants={fadeUp}
        className="text-3xl font-bold tracking-tight text-[#171717] md:text-4xl"
      >
        تواصل معنا
      </motion.h2>

      <motion.span
        aria-hidden
        variants={fadeUp}
        className="h-1 w-14 rounded-full bg-linear-to-r from-primary/50 via-primary to-primary/50"
      />

      <motion.p
        variants={fadeUp}
        className="text-base leading-relaxed text-[#525252] md:text-lg"
      >
        نحن نحب أن نسمع منك
      </motion.p>
    </motion.div>
  );
}
