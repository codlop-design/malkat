"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Clock, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

const CONTACT_HIGHLIGHTS = [
  { icon: Clock, label: "استجابة سريعة خلال 24 ساعة" },
  { icon: Sparkles, label: "استشارات ودعم تعليمي متخصص" },
  { icon: ShieldCheck, label: "تواصل آمن ومباشر" },
] as const;

export default function ContactIntro() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white via-[#F7FAF9] to-white py-12 md:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 start-1/2 size-80 -translate-x-1/2 rounded-full bg-primary/6 blur-3xl"
      />

      <motion.div
        className="relative z-10 container flex max-w-3xl flex-col items-center gap-4 text-center"
        dir="rtl"
        initial={shouldReduceMotion ? "visible" : "hidden"}
        whileInView="visible"
        viewport={motionViewport}
        variants={staggerContainer(0.1, 0.04)}
      >
        <motion.span
          variants={fadeUp}
          className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/90 px-4 py-1.5 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] sm:text-sm"
        >
          <MessageCircle className="size-3.5 text-primary" strokeWidth={2} aria-hidden />
          <span>نحن هنا لمساعدتك</span>
        </motion.span>

        <motion.h2
          variants={fadeUp}
          className="text-2xl font-bold tracking-tight text-[#171717] md:text-3xl lg:text-[34px]"
        >
          يسعدنا تواصلك معنا
        </motion.h2>

        <motion.span
          aria-hidden
          variants={fadeUp}
          className="h-1 w-14 rounded-full bg-linear-to-r from-primary/50 via-primary to-primary/50"
        />

        <motion.p
          variants={fadeUp}
          className="max-w-2xl text-base leading-[1.9] text-[#525252] md:text-lg"
        >
          نحن مستعدون لاستقبال استفساراتكم واقتراحاتكم لدعم رحلة تعليمية ممتعة
          وآمنة لأطفالكم.
        </motion.p>

        <motion.ul
          variants={fadeUp}
          className="mt-3 flex flex-wrap items-center justify-center gap-3"
        >
          {CONTACT_HIGHLIGHTS.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-[#E5ECEA] bg-white px-4 py-2 text-xs font-semibold text-[#333333] shadow-[0_4px_14px_rgba(14,63,58,0.05)] sm:text-sm"
            >
              <Icon className="size-4 text-primary" strokeWidth={2} aria-hidden />
              <span>{label}</span>
            </li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}
