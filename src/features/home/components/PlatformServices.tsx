"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";
import { discoverItemHref } from "../data/discoverLinks";
import type { HomeDiscoverSection } from "../types";
import ServiceCard from "./ServiceCard";

type PlatformServicesProps = {
  content?: HomeDiscoverSection | null;
};

const FEATURED_INDEX = 2;

export default function PlatformServices({ content }: PlatformServicesProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!content?.items?.length) {
    return null;
  }

  const services = content.items;
  const featured = services[FEATURED_INDEX];
  const orderedServices = featured
    ? [
        { service: featured, originalIndex: FEATURED_INDEX },
        ...services
          .map((service, originalIndex) => ({ service, originalIndex }))
          .filter(({ originalIndex }) => originalIndex !== FEATURED_INDEX),
      ]
    : services.map((service, originalIndex) => ({ service, originalIndex }));

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F7FAF9] via-[#F3F8F7] to-white py-8 md:py-10">
      {/* Ambient decorative glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 start-[8%] size-72 rounded-full bg-primary/8 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 end-[8%] size-80 rounded-full bg-[#FAD9B4]/25 blur-3xl"
      />

      <div className="relative z-10 container">
        <motion.div
          className="mx-auto mb-3 flex max-w-3xl flex-col items-center gap-3 text-center md:mb-8"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.1, 0.04)}
        >
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/85 px-4 py-1.5 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] backdrop-blur-xs sm:text-sm"
          >
            <Sparkles className="size-3.5 text-primary" strokeWidth={2} aria-hidden />
            <span>استكشف المحتوى</span>
          </motion.span>

          <motion.h2
            variants={fadeUp}
            className="text-3xl font-bold tracking-tight text-[#171717] md:text-4xl"
          >
            {content.title}
          </motion.h2>

          <motion.span
            aria-hidden
            variants={fadeUp}
            className="h-1 w-14 rounded-full bg-gradient-to-r from-primary/50 via-primary to-primary/50"
          />

          <motion.p
            variants={fadeUp}
            className="max-w-2xl text-base leading-relaxed text-[#525252] md:text-lg"
          >
            {content.description}
          </motion.p>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={fadeUp}
          className="overflow-x-auto overflow-y-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="mx-auto flex w-max snap-x snap-mandatory items-stretch gap-4 py-2">
            {orderedServices.map(({ service, originalIndex }) => (
              <div
                key={service.title}
                className="w-[215px] shrink-0 snap-start sm:w-[230px]"
              >
                <ServiceCard
                  {...service}
                  href={discoverItemHref(originalIndex)}
                  featured={originalIndex === FEATURED_INDEX}
                />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
