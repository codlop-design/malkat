"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Calendar, Sparkles } from "lucide-react";
import ReadMoreLink from "@/src/features/news/components/ReadMoreLink";
import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";
import type { NewsArticle } from "@/src/features/news/types";

type FeaturedNewsProps = {
  article: NewsArticle | null;
};

export default function FeaturedNews({ article }: FeaturedNewsProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!article) {
    return null;
  }

  const { slug, title, excerpt, date, imageSrc } = article;

  return (
    <section className="bg-linear-to-b from-[#FAFDFC] to-white py-10 md:py-14">
      <div className="container">
        <motion.article
          className="group relative grid overflow-hidden rounded-[28px] border border-[#E5ECEA] bg-white shadow-[0_18px_50px_rgba(14,63,58,0.08)] transition-shadow duration-300 hover:shadow-[0_24px_64px_rgba(14,63,58,0.13)] lg:grid-cols-[1.2fr_1fr]"
          dir="rtl"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.1, 0.04)}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-[#D8F3EF]/55 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
          />
          <motion.div
            variants={fadeUp}
            className="relative aspect-4/3 w-full overflow-hidden bg-[#EAF4F2] lg:aspect-auto lg:min-h-[420px]"
          >
            <Image
              src={imageSrc}
              alt={title}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 55vw"
              priority
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent"
            />
            <span className="absolute top-4 start-4 inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-primary shadow-md backdrop-blur-md">
              <Sparkles className="size-3.5" strokeWidth={2} aria-hidden />
              <span>فعالية مميزة</span>
            </span>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="flex flex-col justify-center p-6 text-right sm:p-8 lg:p-10"
          >
            <time className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/15 bg-[#F4FAF9] px-3.5 py-1.5 text-xs font-semibold text-primary sm:text-sm">
              <Calendar className="size-3.5" strokeWidth={2} aria-hidden />
              <span>{date}</span>
            </time>

            <h2 className="mt-4 text-2xl font-bold leading-snug tracking-tight text-[#171717] transition-colors duration-200 group-hover:text-primary md:text-3xl lg:text-[32px] lg:leading-[1.4]">
              {title}
            </h2>

            <span
              aria-hidden
              className="my-4 block h-1 w-12 rounded-full bg-linear-to-l from-primary to-primary/40 transition-all duration-300 group-hover:w-18"
            />

            <p className="line-clamp-4 text-sm leading-[1.95] text-[#525252] md:text-base">
              {excerpt}
            </p>

            <div className="mt-6 md:mt-8">
              <ReadMoreLink href={`/news/all/${slug}`} />
            </div>
          </motion.div>
        </motion.article>
      </div>
    </section>
  );
}
