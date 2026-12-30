"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";

import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

export default function ContactSectionHeader() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="mx-auto mb-6 flex max-w-2xl flex-col items-center gap-1.5 text-center md:mb-8"
      initial={shouldReduceMotion ? "visible" : "hidden"}
      whileInView="visible"
      viewport={motionViewport}
      variants={staggerContainer(0.08, 0)}
    >
      <motion.span
        variants={fadeUp}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary sm:text-sm"
      >
        <MessageCircle className="size-3.5 text-primary" strokeWidth={2} aria-hidden />
        <span>تواصل معنا</span>
      </motion.span>

      <motion.h2
        variants={fadeUp}
        className="text-2xl font-bold tracking-tight text-[#171717] md:text-3xl"
      >
        تواصل معنا
      </motion.h2>

      <motion.p
        variants={fadeUp}
        className="text-sm leading-relaxed text-[#666666] md:text-base"
      >
        نحن نحب أن نسمع منك
      </motion.p>
    </motion.div>
  );
}
