"use client";

import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { ChevronLeft, Home } from "lucide-react";
import { Fragment, useState } from "react";

import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getUserRole } from "@/src/features/auth/roles";
import { fadeUp, staggerContainer } from "@/src/lib/motion";

export type PageHeaderBreadcrumb = {
  label: string;
  href?: string;
};

type PageHeaderProps = {
  title: string;
  breadcrumbs: PageHeaderBreadcrumb[];
};

type ShapeVariant =
  | "circle"
  | "ring"
  | "orbit"
  | "diamond"
  | "pill"
  | "triangle"
  | "hexagon"
  | "plus"
  | "star"
  | "dots";

type FloatingShapeConfig = {
  id: string;
  variant: ShapeVariant;
  className: string;
  x: number[];
  y: number[];
  rotate?: number[];
  scale?: number[];
  duration: number;
  delay?: number;
};

const FLOATING_SHAPES: FloatingShapeConfig[] = [
  {
    id: "orbit-1",
    variant: "orbit",
    className: "-top-6 start-[4%] size-16 md:-top-8 md:size-24",
    x: [0, 24, -12, 0],
    y: [0, 14, -8, 0],
    rotate: [0, 180, 360],
    duration: 18,
  },
  {
    id: "diamond-1",
    variant: "diamond",
    className: "top-[18%] start-[14%] hidden size-5 md:block",
    x: [0, 32, -18, 0],
    y: [0, -18, 12, 0],
    rotate: [12, 75, -18, 12],
    duration: 9,
  },
  {
    id: "triangle-1",
    variant: "triangle",
    className: "bottom-[16%] start-[10%] size-3.5 md:size-5",
    x: [0, 32, 12, 0],
    y: [0, -20, -6, 0],
    rotate: [0, 45, -25, 0],
    duration: 10.5,
    delay: 0.4,
  },
  {
    id: "plus-1",
    variant: "plus",
    className: "top-[22%] start-[28%] hidden size-3.5 md:block",
    x: [0, -24, 20, 0],
    y: [0, 18, -14, 0],
    rotate: [0, 135, 270, 360],
    duration: 11,
  },
  {
    id: "circle-1",
    variant: "circle",
    className: "bottom-[20%] start-[26%] hidden size-3.5 md:block",
    x: [0, 40, -16, 0],
    y: [0, -20, 10, 0],
    scale: [1, 1.25, 0.85, 1],
    duration: 8.5,
    delay: 0.6,
  },
  {
    id: "dots-1",
    variant: "dots",
    className: "bottom-3 start-[36%] hidden md:grid",
    x: [0, 28, -18, 0],
    y: [0, -12, 8, 0],
    duration: 12,
  },
  {
    id: "star-1",
    variant: "star",
    className: "top-[12%] start-[42%] size-3.5 md:size-4.5",
    x: [0, 32, -28, 0],
    y: [0, 16, -10, 0],
    rotate: [0, 90, 180],
    scale: [0.9, 1.2, 0.9],
    duration: 10,
    delay: 0.2,
  },
  {
    id: "pill-1",
    variant: "pill",
    className: "bottom-[14%] start-[48%] hidden h-2.5 w-7 md:block",
    x: [0, -36, 24, 0],
    y: [0, -16, 10, 0],
    rotate: [-18, 25, -30, -18],
    duration: 11.5,
  },
  {
    id: "hexagon-1",
    variant: "hexagon",
    className: "top-[16%] start-[58%] hidden size-5.5 md:block",
    x: [0, -32, 24, 0],
    y: [0, 20, -12, 0],
    rotate: [0, -45, 30, 0],
    duration: 9.5,
    delay: 0.5,
  },
  {
    id: "circle-2",
    variant: "circle",
    className: "bottom-[22%] start-[64%] hidden size-3 md:block",
    x: [0, -30, 26, 0],
    y: [0, -22, 10, 0],
    scale: [1, 1.3, 0.9, 1],
    duration: 7.5,
  },
  {
    id: "diamond-2",
    variant: "diamond",
    className: "top-[55%] start-[72%] hidden size-4.5 md:block",
    x: [0, -34, 18, 0],
    y: [0, -20, 14, 0],
    rotate: [20, -40, 55, 20],
    duration: 10,
    delay: 0.3,
  },
  {
    id: "plus-2",
    variant: "plus",
    className: "top-[20%] start-[76%] hidden size-3.5 md:block",
    x: [0, 26, -24, 0],
    y: [0, 20, -12, 0],
    rotate: [0, -120, -240, -360],
    duration: 9.5,
  },
  {
    id: "ring-1",
    variant: "ring",
    className: "-top-5 end-[6%] size-14 md:-top-6 md:size-22",
    x: [0, -22, 14, 0],
    y: [0, 16, -10, 0],
    scale: [1, 1.1, 0.95, 1],
    duration: 13,
  },
  {
    id: "triangle-2",
    variant: "triangle",
    className: "bottom-[18%] end-[12%] size-3.5 md:size-4.5",
    x: [0, -34, 16, 0],
    y: [0, -20, 12, 0],
    rotate: [10, -50, 35, 10],
    duration: 8.8,
    delay: 0.7,
  },
  {
    id: "star-2",
    variant: "star",
    className: "bottom-[26%] end-[22%] hidden size-4 md:block",
    x: [0, 28, -22, 0],
    y: [0, -18, 14, 0],
    rotate: [0, -90, -180],
    duration: 9.2,
  },
  {
    id: "pill-2",
    variant: "pill",
    className: "top-[32%] end-[4%] hidden h-2 w-6 md:block",
    x: [0, -28, 10, 0],
    y: [0, 20, -14, 0],
    rotate: [25, -20, 35, 25],
    duration: 10.5,
  },
];

function ShapeVisual({ variant }: { variant: ShapeVariant }) {
  switch (variant) {
    case "orbit":
      return (
        <div className="relative flex size-full items-center justify-center rounded-full border border-dashed border-primary/30">
          <span className="absolute -top-1.5 size-2.5 rounded-full bg-primary/45" />
          <div className="size-3/5 rounded-full border border-primary/15" />
        </div>
      );
    case "ring":
      return (
        <div className="flex size-full items-center justify-center rounded-full border border-primary/20">
          <div className="size-3/5 rounded-full border border-primary/25" />
        </div>
      );
    case "circle":
      return (
        <div className="size-full rounded-full border border-primary/30 bg-primary/15" />
      );
    case "diamond":
      return (
        <div className="size-full rounded-xl border-2 border-primary/25 bg-primary/10" />
      );
    case "pill":
      return (
        <div className="size-full rounded-full border border-primary/25 bg-[#7CD4CB]/25" />
      );
    case "dots":
      return (
        <div className="grid grid-cols-4 gap-2 opacity-60">
          {Array.from({ length: 8 }).map((_, idx) => (
            <span key={idx} className="size-1.5 rounded-full bg-primary/40" />
          ))}
        </div>
      );
    case "hexagon":
      return (
        <svg viewBox="0 0 40 40" fill="none" className="size-full text-primary/30">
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
        <svg viewBox="0 0 32 32" fill="none" className="size-full text-primary/35">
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
        <svg viewBox="0 0 24 24" fill="none" className="size-full text-primary/40">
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
        <svg viewBox="0 0 24 24" fill="none" className="size-full text-primary/35">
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

export default function PageHeader({ title, breadcrumbs }: PageHeaderProps) {
  const { user, isAuthReady } = useAuth();
  const role = isAuthReady ? getUserRole(user) : null;
  const hideBreadcrumbs = role === "instructor" || role === "organization";
  const shouldReduceMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const nextScrolled = latest > 20;
    if (nextScrolled !== isScrolled) {
      setIsScrolled(nextScrolled);
    }
  });

  return (
    <section className="relative overflow-hidden border-b border-primary/10 bg-[#F4FAF9] py-10 md:py-14">
      <motion.div
        initial={shouldReduceMotion ? false : { scale: 1.05, opacity: 0.7 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0"
        aria-hidden
      >
        <Image
          src="/bg-header.png"
          alt=""
          fill
          className="object-cover object-center opacity-85"
          sizes="100vw"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/45 via-white/25 to-white/75" />
      </motion.div>

      {/* Ambient decorative glows */}
      <motion.div
        aria-hidden
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [0, 30, -20, 0], y: [0, -14, 10, 0], opacity: [0.35, 0.55, 0.35] }
        }
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-16 start-[12%] size-48 rounded-full bg-primary/15 blur-3xl"
      />
      <motion.div
        aria-hidden
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [0, -32, 22, 0], y: [0, 14, -10, 0], opacity: [0.25, 0.45, 0.25] }
        }
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.8,
        }}
        className="pointer-events-none absolute -bottom-20 end-[10%] size-56 rounded-full bg-[#7CD4CB]/25 blur-3xl"
      />

      {/* Varied roaming geometric shapes */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {FLOATING_SHAPES.map((shape) => (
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
            <ShapeVisual variant={shape.variant} />
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 container">
        <motion.div
          className="flex w-full flex-col items-center justify-center gap-3.5 text-center"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          animate="visible"
          variants={staggerContainer(0.1, 0.04)}
        >
          {!hideBreadcrumbs ? (
            <motion.nav
              layout={shouldReduceMotion ? false : "position"}
              variants={fadeUp}
              transition={{
                layout: { type: "spring", stiffness: 280, damping: 28 },
              }}
              aria-label="مسار التصفح"
              className={`inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-primary/15 bg-white/85 px-4 py-1.5 text-xs shadow-[0_4px_16px_rgba(0,128,117,0.06)] backdrop-blur-md sm:text-sm ${
                isScrolled ? "self-start" : "self-center"
              }`}
            >
              {breadcrumbs.map((item, i) => {
                const isLast = i === breadcrumbs.length - 1;
                return (
                  <Fragment key={`${item.label}-${i}`}>
                    {i > 0 ? (
                      <ChevronLeft
                        className="size-3.5 shrink-0 text-primary/60"
                        strokeWidth={2.2}
                        aria-hidden
                      />
                    ) : null}
                    <span className="inline-flex items-center gap-1.5">
                      {item.href && !isLast ? (
                        <Link
                          href={item.href}
                          className="inline-flex items-center gap-1.5 font-medium text-[#525252] transition-colors hover:text-primary"
                        >
                          {i === 0 ? (
                            <Home
                              className="size-3.5 text-primary/80"
                              strokeWidth={2}
                              aria-hidden
                            />
                          ) : null}
                          <span>{item.label}</span>
                        </Link>
                      ) : (
                        <span
                          className="font-semibold text-primary"
                          aria-current="page"
                        >
                          {item.label}
                        </span>
                      )}
                    </span>
                  </Fragment>
                );
              })}
            </motion.nav>
          ) : null}

          <motion.h1
            variants={fadeUp}
            className="text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl md:text-4xl"
          >
            {title}
          </motion.h1>

          <motion.span
            aria-hidden
            initial={shouldReduceMotion ? false : { scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{
              duration: 0.45,
              delay: 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="h-1 w-14 origin-center rounded-full bg-gradient-to-r from-primary/60 via-primary to-primary/60"
          />
        </motion.div>
      </div>
    </section>
  );
}
