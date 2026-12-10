"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";
import { cn } from "@/src/lib/utils";
import { discoverItemHref } from "../data/discoverLinks";
import type { HomeDiscoverSection } from "../types";
import ServiceCard from "./ServiceCard";
import "swiper/css";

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
  const rightColumn = [services[0], services[1]].filter(Boolean);
  const leftColumn = [services[3], services[4]].filter(Boolean);
  const mobileServices = featured
    ? [
        { service: featured, originalIndex: FEATURED_INDEX },
        ...services
          .map((service, originalIndex) => ({ service, originalIndex }))
          .filter(({ originalIndex }) => originalIndex !== FEATURED_INDEX),
      ]
    : services.map((service, originalIndex) => ({ service, originalIndex }));

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F7FAF9] via-[#F3F8F7] to-white py-16 md:py-24">
      {/* Ambient decorative glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 start-[8%] size-72 rounded-full bg-primary/8 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 end-[8%] size-80 rounded-full bg-[#FAD9B4]/25 blur-3xl"
      />

      <div className="relative z-10 container overflow-hidden">
        <motion.div
          className="mx-auto mb-12 flex max-w-3xl flex-col items-center gap-3.5 text-center md:mb-14"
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
          className="overflow-hidden lg:hidden"
        >
          <Swiper
            spaceBetween={16}
            slidesPerView={1.25}
            breakpoints={{
              540: { slidesPerView: 1.75, spaceBetween: 18 },
              768: { slidesPerView: 2.2, spaceBetween: 20 },
            }}
            className="services-swiper overflow-visible! py-2!"
          >
            {mobileServices.map(({ service, originalIndex }) => (
              <SwiperSlide key={service.title} className="h-auto!">
                <ServiceCard
                  {...service}
                  href={discoverItemHref(originalIndex)}
                  featured={originalIndex === FEATURED_INDEX}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </motion.div>

        <motion.div
          className="hidden gap-6 lg:grid lg:grid-cols-3 lg:grid-rows-2"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.1, 0.12)}
        >
          {rightColumn.map((service, index) => (
            <motion.div
              key={service.title}
              variants={fadeUp}
              className={cn(
                "col-start-1",
                index === 0 ? "row-start-1" : "row-start-2",
              )}
            >
              <ServiceCard {...service} href={discoverItemHref(index)} />
            </motion.div>
          ))}

          {featured ? (
            <motion.div
              variants={fadeUp}
              className="col-start-2 row-span-2 row-start-1"
            >
              <ServiceCard
                {...featured}
                href={discoverItemHref(FEATURED_INDEX)}
                featured
              />
            </motion.div>
          ) : null}

          {leftColumn.map((service, index) => (
            <motion.div
              key={service.title}
              variants={fadeUp}
              className={cn(
                "col-start-3",
                index === 0 ? "row-start-1" : "row-start-2",
              )}
            >
              <ServiceCard {...service} href={discoverItemHref(index + 3)} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
