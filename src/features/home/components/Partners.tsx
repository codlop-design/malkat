"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Handshake } from "lucide-react";
import type { HomePartnerItem, HomePartnersSection } from "../types";

import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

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
    <div
      title={title || undefined}
      className="group relative flex h-[76px] w-full items-center justify-center overflow-hidden rounded-xl border border-[#E5ECEA] bg-white p-3 shadow-[0_4px_16px_rgba(14,63,58,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_10px_24px_rgba(0,128,117,0.1)] md:h-[84px] md:p-3.5"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-[#D8F3EF]/60 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
      />
      <Image
        src={partner.image}
        width={96}
        height={64}
        alt={imageAlt}
        className="relative z-10 h-auto max-h-11 w-full object-contain transition-transform duration-300 group-hover:scale-105 md:max-h-12"
      />
    </div>
  );

  if (!partner.url) {
    return <div className="w-full">{logo}</div>;
  }

  return (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block w-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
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
  const row1 = content.items.filter((_, index) => index % 2 === 0);
  const row2 = content.items.filter((_, index) => index % 2 === 1);

  const renderMarqueeRow = (
    items: HomePartnerItem[],
    direction: "left" | "right",
    rowKey: string,
  ) => {
    if (!items.length) return null;

    const baseItems: HomePartnerItem[] = [];
    while (baseItems.length < 6) {
      baseItems.push(...items);
    }

    const animClass = shouldReduceMotion
      ? ""
      : direction === "left"
        ? "animate-marquee-left"
        : "animate-marquee-right";

    return (
      <div
        dir="ltr"
        className="w-full overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"
      >
        <div
          className={`flex w-max hover:[animation-play-state:paused] ${animClass}`}
        >
          {[0, 1].map((copyIndex) => (
            <div
              key={`${rowKey}-copy-${copyIndex}`}
              aria-hidden={copyIndex === 1}
              className="flex shrink-0 items-center gap-3 pr-3 md:gap-4 md:pr-4"
            >
              {baseItems.map((partner, index) => (
                <div
                  key={`${rowKey}-${copyIndex}-${partner.id ?? partner.image}-${index}`}
                  className="w-[130px] shrink-0 sm:w-[144px] md:w-[152px]"
                >
                  <PartnerLogo partner={partner} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white via-[#F7FAF9] to-white py-8 md:py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 start-1/2 size-96 -translate-x-1/2 rounded-full bg-primary/6 blur-3xl"
      />

      <div className="relative z-10 container">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <motion.div
            className="flex flex-col items-center gap-3 text-center lg:max-w-[460px] lg:shrink-0 lg:items-start lg:text-start xl:max-w-[500px]"
            initial={shouldReduceMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={motionViewport}
            variants={staggerContainer(0.1, 0.04)}
          >
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/90 px-3.5 py-1 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] backdrop-blur-xs sm:text-sm"
            >
              <Handshake className="size-4 text-primary" strokeWidth={2} aria-hidden />
              <span>شركاؤنا</span>
            </motion.span>

            <motion.h2
              variants={fadeUp}
              className="text-2xl font-bold tracking-tight text-[#171717] md:text-3xl lg:text-4xl"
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
              className="text-sm leading-relaxed text-[#525252] md:text-base"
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
              className="relative flex w-full min-w-0 flex-col gap-3 overflow-hidden lg:flex-1"
            >
              {renderMarqueeRow(row1, "left", "row1")}
              {renderMarqueeRow(row2, "right", "row2")}
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
