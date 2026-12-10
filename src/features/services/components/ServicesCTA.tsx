"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { ServicePageSection } from "@/src/features/services/types/servicePage";
import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

type ServicesCTAProps = {
  section: ServicePageSection;
};

type CtaShapeVariant =
  | "orbit"
  | "ring"
  | "diamond"
  | "triangle"
  | "hexagon"
  | "plus"
  | "star"
  | "pill";

type CtaShapeConfig = {
  id: string;
  variant: CtaShapeVariant;
  className: string;
  x: number[];
  y: number[];
  rotate?: number[];
  scale?: number[];
  duration: number;
  delay?: number;
};

const CTA_SHAPES: CtaShapeConfig[] = [
  {
    id: "cta-orbit",
    variant: "orbit",
    className: "-top-6 start-[5%] size-20 md:size-28",
    x: [0, 26, -14, 0],
    y: [0, 16, -8, 0],
    rotate: [0, 180, 360],
    duration: 18,
  },
  {
    id: "cta-diamond",
    variant: "diamond",
    className: "top-[22%] start-[14%] hidden size-6 md:block",
    x: [0, 30, -18, 0],
    y: [0, -18, 12, 0],
    rotate: [12, 75, -18, 12],
    duration: 9,
  },
  {
    id: "cta-triangle",
    variant: "triangle",
    className: "bottom-[16%] start-[10%] size-4.5 md:size-6",
    x: [0, 34, 12, 0],
    y: [0, -22, -6, 0],
    rotate: [0, 45, -25, 0],
    duration: 10.5,
    delay: 0.4,
  },
  {
    id: "cta-plus",
    variant: "plus",
    className: "top-[18%] start-[28%] hidden size-4 md:block",
    x: [0, -24, 20, 0],
    y: [0, 18, -14, 0],
    rotate: [0, 135, 270, 360],
    duration: 11,
  },
  {
    id: "cta-star",
    variant: "star",
    className: "bottom-[22%] start-[24%] hidden size-5 md:block",
    x: [0, 32, -24, 0],
    y: [0, -18, 12, 0],
    rotate: [0, 90, 180],
    duration: 9.5,
  },
  {
    id: "cta-ring",
    variant: "ring",
    className: "-bottom-8 end-[6%] size-20 md:size-28",
    x: [0, -24, 14, 0],
    y: [0, -16, 10, 0],
    scale: [1, 1.1, 0.95, 1],
    duration: 13,
  },
  {
    id: "cta-hexagon",
    variant: "hexagon",
    className: "top-[20%] end-[14%] size-5 md:size-7",
    x: [0, -30, 22, 0],
    y: [0, 20, -12, 0],
    rotate: [0, -45, 30, 0],
    duration: 9.5,
    delay: 0.5,
  },
  {
    id: "cta-pill",
    variant: "pill",
    className: "bottom-[24%] end-[22%] hidden h-2.5 w-8 md:block",
    x: [0, -28, 16, 0],
    y: [0, -16, 12, 0],
    rotate: [-18, 25, -25, -18],
    duration: 11,
  },
  {
    id: "cta-star-2",
    variant: "star",
    className: "top-[16%] end-[28%] hidden size-4.5 md:block",
    x: [0, 26, -22, 0],
    y: [0, 16, -12, 0],
    rotate: [0, -90, -180],
    duration: 10,
  },
];

function CtaShapeVisual({ variant }: { variant: CtaShapeVariant }) {
  switch (variant) {
    case "orbit":
      return (
        <div className="relative flex size-full items-center justify-center rounded-full border border-dashed border-[#8CE9DF]/30">
          <span className="absolute -top-1.5 size-2.5 rounded-full bg-[#8CE9DF]/50" />
          <div className="size-3/5 rounded-full border border-white/15" />
        </div>
      );
    case "ring":
      return (
        <div className="flex size-full items-center justify-center rounded-full border border-white/18">
          <div className="size-3/5 rounded-full border border-[#8CE9DF]/25" />
        </div>
      );
    case "diamond":
      return (
        <div className="size-full rounded-lg border-2 border-[#8CE9DF]/30 bg-white/5" />
      );
    case "pill":
      return (
        <div className="size-full rounded-full border border-[#8CE9DF]/30 bg-[#8CE9DF]/12" />
      );
    case "hexagon":
      return (
        <svg viewBox="0 0 40 40" fill="none" className="size-full text-[#8CE9DF]/35">
          <polygon
            points="20,3 35,11.5 35,28.5 20,37 5,28.5 5,11.5"
            stroke="currentColor"
            strokeWidth="2"
            fill="currentColor"
            fillOpacity="0.1"
          />
        </svg>
      );
    case "triangle":
      return (
        <svg viewBox="0 0 32 32" fill="none" className="size-full text-[#8CE9DF]/35">
          <path
            d="M16 4L28 26H4L16 4Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.12"
          />
        </svg>
      );
    case "plus":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="size-full text-white/35">
          <path
            d="M12 4V20M4 12H20"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="size-full text-[#8CE9DF]/40">
          <path
            d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.15"
          />
        </svg>
      );
  }
}

export default function ServicesCTA({ section }: ServicesCTAProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="bg-white py-12 md:py-16">
      <div className="container" dir="rtl">
        <motion.div
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.1, 0.04)}
          className="relative overflow-hidden rounded-[28px] border border-[#0E4A44]/20 bg-[#0B3B36] bg-linear-to-br from-[#0F524B] via-[#0B3B36] to-[#072925] px-6 py-12 text-center text-white shadow-[0_24px_60px_rgba(14,63,58,0.18)] sm:px-12 md:py-16"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 start-[10%] size-72 rounded-full bg-[#22B5A7]/18 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 end-[10%] size-72 rounded-full bg-[#008075]/25 blur-3xl"
          />

          {/* Floating geometric shapes */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {CTA_SHAPES.map((shape) => (
              <motion.div
                key={shape.id}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : {
                        x: shape.x,
                        y: shape.y,
                        rotate: shape.rotate,
                        scale: shape.scale,
                      }
                }
                transition={{
                  duration: shape.duration,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: shape.delay ?? 0,
                }}
                className={`absolute ${shape.className}`}
              >
                <CtaShapeVisual variant={shape.variant} />
              </motion.div>
            ))}
          </div>

          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center justify-center gap-5 text-center">
            <motion.div
              variants={fadeUp}
              className="flex flex-wrap items-center justify-center gap-3"
            >
              {section.icon ? (
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-md ring-4 ring-white/15">
                  <Image
                    src={section.icon}
                    alt=""
                    width={32}
                    height={32}
                    className="size-8 object-contain"
                    unoptimized
                  />
                </div>
              ) : null}
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-[#8CE9DF] backdrop-blur-xs sm:text-sm">
                خدمات مخصصة لاحتياجاتك
              </span>
            </motion.div>

            {section.title ? (
              <motion.h2
                variants={fadeUp}
                className="text-2xl font-bold leading-snug tracking-tight text-white md:text-3xl lg:text-[34px]"
              >
                {section.title}
              </motion.h2>
            ) : null}

            <motion.span
              aria-hidden
              variants={fadeUp}
              className="h-1 w-14 rounded-full bg-linear-to-r from-[#8CE9DF]/40 via-[#8CE9DF] to-[#8CE9DF]/40"
            />

            {section.content ? (
              <motion.p
                variants={fadeUp}
                className="max-w-xl text-sm leading-[1.9] text-white/85 md:text-base"
              >
                {section.content}
              </motion.p>
            ) : null}

            <motion.div
              variants={fadeUp}
              className="mt-2 flex w-full flex-col items-center justify-center gap-3.5 sm:w-auto sm:flex-row"
            >
              <motion.div
                className="w-full sm:w-auto"
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
              >
                <Link
                  href="/request-service"
                  className="group relative inline-flex w-full min-w-[165px] items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-7 py-3.5 text-base font-bold text-primary shadow-[0_10px_24px_rgba(0,0,0,0.2)] transition-shadow duration-200 hover:shadow-[0_14px_30px_rgba(0,0,0,0.28)] sm:w-auto"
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
                  <span className="relative z-10">طلب خدمة</span>
                  <ArrowLeft
                    className="relative z-10 size-4.5 transition-transform duration-200 group-hover:-translate-x-1"
                    strokeWidth={2}
                    aria-hidden
                  />
                </Link>
              </motion.div>

              <motion.div
                className="w-full sm:w-auto"
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
              >
                <Link
                  href="/contact"
                  className="group relative inline-flex w-full min-w-[165px] items-center justify-center gap-2 overflow-hidden rounded-full border border-white/65 bg-white/8 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-xs transition-colors duration-300 hover:border-white hover:text-primary sm:w-auto"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-white transition-transform duration-300 ease-out group-hover:translate-x-0"
                  />
                  <MessageCircle
                    className="relative z-10 size-4.5"
                    strokeWidth={2}
                    aria-hidden
                  />
                  <span className="relative z-10">تواصل معنا</span>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
