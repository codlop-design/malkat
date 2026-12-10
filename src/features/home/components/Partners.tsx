"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Handshake } from "lucide-react";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { HomePartnerItem, HomePartnersSection } from "../types";

import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

import "swiper/css";

type PartnersProps = {
  content?: HomePartnersSection | null;
};

type PartnerLogoProps = {
  partner: HomePartnerItem;
};

function PartnerLogo({ partner }: PartnerLogoProps) {
  const title = partner.title?.trim();
  const imageAlt = title || "";
  const linkLabel = title || "زيارة موقع الشريك";
  const logo = (
    <div className="group flex flex-col items-center gap-3 text-center">
      <div className="relative flex h-[104px] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#E5ECEA] bg-white p-4 shadow-[0_6px_22px_rgba(14,63,58,0.05)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/30 group-hover:shadow-[0_14px_32px_rgba(0,128,117,0.12)] md:h-[120px] md:p-5">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-[#D8F3EF]/60 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
        />
        <Image
          src={partner.image}
          width={96}
          height={96}
          alt={imageAlt}
          className="relative z-10 h-auto max-h-14 w-full object-contain transition-transform duration-300 group-hover:scale-105 md:max-h-18"
        />
      </div>
      {title ? (
        <span className="line-clamp-2 min-h-10 text-xs font-semibold leading-5 text-[#525252] transition-colors duration-200 group-hover:text-primary sm:text-sm">
          {title}
        </span>
      ) : null}
    </div>
  );

  if (!partner.url) {
    return <div className="mx-auto w-full max-w-[156px]">{logo}</div>;
  }

  return (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mx-auto block w-full max-w-[156px] rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      aria-label={linkLabel}
    >
      {logo}
    </a>
  );
}

export default function Partners({ content }: PartnersProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!content) {
    return null;
  }

  const hasPartnerLogos = content.items.length > 0;
  const shouldLoop = content.items.length > 8;

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white via-[#F7FAF9] to-white py-16 md:py-22">
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 start-1/2 size-96 -translate-x-1/2 rounded-full bg-primary/6 blur-3xl"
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
            className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/90 px-4 py-1.5 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] backdrop-blur-xs sm:text-sm"
          >
            <Handshake className="size-4 text-primary" strokeWidth={2} aria-hidden />
            <span>شركاؤنا</span>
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
            className="h-1 w-14 rounded-full bg-linear-to-r from-primary/50 via-primary to-primary/50"
          />

          <motion.p
            variants={fadeUp}
            className="max-w-2xl text-base leading-relaxed text-[#525252] md:text-lg"
          >
            {content.description}
          </motion.p>
        </motion.div>

        {hasPartnerLogos ? (
          <motion.div
            initial={shouldReduceMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={motionViewport}
            variants={fadeUp}
            className="relative -mx-5 overflow-hidden ps-5 md:mx-0 md:ps-0"
          >
            <Swiper
              modules={[Autoplay]}
              loop={shouldLoop}
              centerInsufficientSlides={!shouldLoop}
              speed={600}
              spaceBetween={12}
              slidesPerView={2.5}
              autoplay={{
                delay: 2500,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              breakpoints={{
                480: { slidesPerView: 3.2, spaceBetween: 14 },
                768: { slidesPerView: 4, spaceBetween: 20 },
                1024: { slidesPerView: 5, spaceBetween: 24 },
                1280: { slidesPerView: 7, spaceBetween: 24 },
              }}
              className="partners-swiper overflow-visible! py-3!"
            >
              {content.items.map((partner, index) => (
                <SwiperSlide
                  key={partner.id ?? `${partner.image}-${index}`}
                  className="h-auto!"
                >
                  <PartnerLogo partner={partner} />
                </SwiperSlide>
              ))}
            </Swiper>
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}
