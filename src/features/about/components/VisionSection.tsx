"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";

import VisionCard from "@/src/features/about/components/VisionCard";
import {
  fadeUp,
  motionViewport,
  staggerContainer,
} from "@/src/lib/motion";
import type { VisionMessage } from "@/src/features/about/types";

type VisionSectionProps = {
  messages: VisionMessage[];
};

export default function VisionSection({ messages }: VisionSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!messages.length) {
    return null;
  }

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
          className="mx-auto mb-12 flex max-w-3xl flex-col items-center gap-3.5 text-center md:mb-14"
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
            <span>رؤيتنا ورسالتنا</span>
          </motion.span>

          <motion.h2
            variants={fadeUp}
            className="mt-1 text-2xl font-bold leading-tight tracking-tight text-white md:text-3xl lg:text-4xl"
          >
            ما الذي نؤمن به ونسعى إليه
          </motion.h2>

          <motion.span
            aria-hidden
            variants={fadeUp}
            className="h-1 w-14 rounded-full bg-linear-to-r from-[#8CE9DF]/40 via-[#8CE9DF] to-[#8CE9DF]/40"
          />
        </motion.header>

        <motion.div
          className="grid items-stretch gap-6 md:grid-cols-2 lg:gap-8"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.14)}
        >
          {messages.map((message) => (
            <motion.div
              key={message.title}
              variants={fadeUp}
              className="h-full"
            >
              <VisionCard
                label={message.title}
                lead={message.content}
                bullets={message.items}
                icon={
                  <Image
                    src={message.icon}
                    alt=""
                    width={36}
                    height={36}
                    className="size-9 object-contain"
                  />
                }
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
