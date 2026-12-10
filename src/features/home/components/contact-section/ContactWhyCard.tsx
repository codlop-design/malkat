"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

import { fadeUp } from "@/src/lib/motion";

const WHY_CONTACT_REASONS = [
  "تسجيل طفلك في البرنامج",
  "طلب شراكة مؤسسية",
  "استفسارات عامة",
  "اقتراحات وأفكار",
] as const;

export default function ContactWhyCard() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={fadeUp}
      className="relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] bg-[#008075] bg-linear-to-br from-[#008075] via-[#007369] to-[#0B4D47] p-6 text-white shadow-[0_20px_48px_rgba(0,128,117,0.22)] sm:p-7"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-12 -end-12 size-40 rounded-full border border-white/12"
      >
        <div className="m-5 size-30 rounded-full border border-white/10" />
      </div>

      <div className="relative z-10">
        <h3 className="mb-5 text-lg font-bold sm:text-xl">
          لماذا تتواصل معنا؟ 👋
        </h3>
        <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
          {WHY_CONTACT_REASONS.map((reason) => (
            <li
              key={reason}
              className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-white/10 px-3.5 py-2.5 text-sm font-medium backdrop-blur-xs"
            >
              <CheckCircle2
                className="size-4 shrink-0 text-[#8CE9DF]"
                strokeWidth={2}
                aria-hidden
              />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      <motion.div
        initial={{ x: 0, rotate: 0, scale: 1 }}
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: [0, -2.5, 2.5, -1.5, 1.5, 0],
                rotate: [0, -0.5, 0.5, -0.25, 0.25, 0],
                scale: [1, 1.012, 1, 1.008, 1],
              }
        }
        transition={{
          duration: 0.85,
          delay: 0.6,
          repeat: Infinity,
          repeatDelay: 5,
          ease: [0.45, 0, 0.55, 1],
        }}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.02, y: -2 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
        className="relative z-10 mt-6"
      >
        <Link
          href="/contact"
          className="group relative inline-flex w-full items-center justify-between overflow-hidden rounded-full border border-white/85 bg-white px-5 py-2.5 text-sm font-bold text-primary shadow-[0_8px_22px_rgba(0,0,0,0.16)] transition-all duration-300 hover:border-white/40 hover:text-white hover:shadow-[0_12px_28px_rgba(0,0,0,0.24)] sm:text-base"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 -translate-x-full bg-[#093E39] transition-transform duration-400 ease-out group-hover:translate-x-0"
          />
          <span className="relative z-10 ps-2">تواصل معنا الآن</span>
          <span className="relative z-10 flex size-8 items-center justify-center rounded-full bg-[#E8F6F4] text-primary transition-colors duration-300 group-hover:bg-white/20 group-hover:text-white">
            <ArrowLeft
              className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              strokeWidth={2}
              aria-hidden
            />
          </span>
        </Link>
      </motion.div>
    </motion.div>
  );
}
