"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Calendar } from "lucide-react";

import ShareButton from "@/src/components/ShareButton";
import NewsArticleGallery from "@/src/features/news/components/NewsArticleGallery";
import {
  fadeUp,
  motionViewport,
  staggerContainer,
} from "@/src/lib/motion";
import { buildSwiperImages } from "@/src/features/news/lib/normalizeNewsImages";
import type { NewsArticle, NewsArticleDetail } from "@/src/features/news/types";

type NewsArticleSectionProps = {
  article: NewsArticle;
  detail: NewsArticleDetail;
};

export default function NewsArticleSection({
  article,
  detail,
}: NewsArticleSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const shareUrl = `/news/all/${article.slug}`;
  const swiperImages = buildSwiperImages(article.imageSrc, detail.gallery);

  return (
    <section className="relative overflow-x-clip bg-linear-to-b from-[#FAFDFC] via-white to-[#F7FAF9] py-10 md:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute top-10 start-[8%] size-72 rounded-full bg-primary/6 blur-3xl"
      />

      <motion.div
        className="relative z-10 container flex flex-col gap-10"
        dir="rtl"
        initial={shouldReduceMotion ? "visible" : "hidden"}
        whileInView="visible"
        viewport={motionViewport}
        variants={staggerContainer(0.08, 0.04)}
      >
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
          <motion.article
            variants={fadeUp}
            className="min-w-0 flex-1 rounded-[28px] border border-[#E5ECEA] bg-white p-6 text-right shadow-[0_14px_44px_rgba(14,63,58,0.06)] sm:p-8 lg:flex-[1.1] lg:p-10"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#EEF2F1] pb-4">
              {article.date ? (
                <time className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-[#F4FAF9] px-3.5 py-1.5 text-xs font-semibold text-primary sm:text-sm">
                  <Calendar className="size-3.5" strokeWidth={2} aria-hidden />
                  <span>{article.date}</span>
                </time>
              ) : (
                <span />
              )}
              <ShareButton
                url={shareUrl}
                title={detail.title}
                className="size-10 rounded-full border border-primary/15 bg-[#F4FAF9] text-primary transition-all duration-200 hover:border-primary hover:bg-primary hover:text-white hover:shadow-[0_6px_16px_rgba(0,128,117,0.2)]"
              />
            </div>

            <h1 className="mt-5 text-2xl font-bold leading-snug tracking-tight text-[#171717] md:text-3xl lg:text-[34px]">
              {detail.title}
            </h1>

            <span
              aria-hidden
              className="my-4 block h-1 w-14 rounded-full bg-linear-to-l from-primary to-primary/40"
            />

            {detail.video ? (
              <div className="mt-6 overflow-hidden rounded-2xl border border-[#E5ECEA] bg-[#0B1413] shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
                <video
                  key={detail.video}
                  src={detail.video}
                  controls
                  playsInline
                  preload="metadata"
                  className="aspect-video w-full object-contain"
                >
                  <source src={detail.video} type="video/mp4" />
                </video>
              </div>
            ) : null}

            <div
              className="prose prose-sm mt-6 max-w-none leading-[1.95] text-[#454545] md:prose-base [&_a]:font-semibold [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline [&_h2]:text-[#171717] [&_h3]:text-[#171717] [&_strong]:text-[#171717]"
              dangerouslySetInnerHTML={{ __html: detail.contentHtml }}
            />
          </motion.article>

          {swiperImages.length > 0 ? (
            <motion.div
              variants={fadeUp}
              className="w-full min-w-0 flex-1 rounded-[28px] border border-[#E5ECEA] bg-white p-3.5 shadow-[0_14px_44px_rgba(14,63,58,0.06)] sm:p-4 lg:sticky lg:top-[75px] lg:max-w-[540px]"
            >
              <NewsArticleGallery images={swiperImages} />
            </motion.div>
          ) : null}
        </div>
      </motion.div>
    </section>
  );
}
