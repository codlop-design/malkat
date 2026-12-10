"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

import NewsCard from "@/src/features/news/components/NewsCard";
import {
  fadeUp,
  motionViewport,
  staggerContainer,
} from "@/src/lib/motion";
import type { NewsArticle } from "@/src/features/news/types";

type LatestNewsSectionProps = {
  articles: NewsArticle[];
};

export default function LatestNewsSection({ articles }: LatestNewsSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!articles.length) {
    return null;
  }

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#F7FAF9] via-[#FAFDFC] to-white py-14 md:py-18">
      <div className="container">
        <motion.div
          dir="rtl"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.08, 0.04)}
        >
          <motion.div
            variants={fadeUp}
            className="mb-8 flex flex-wrap items-center justify-between gap-4 md:mb-10"
          >
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-[#171717] md:text-3xl">
                آخر الفعاليات
              </h2>
              <span
                aria-hidden
                className="block h-1 w-12 rounded-full bg-linear-to-l from-primary to-primary/40"
              />
            </div>

            <Link
              href="/news/all"
              className="group relative inline-flex shrink-0 items-center gap-1.5 overflow-hidden rounded-full border border-primary/25 bg-white px-4 py-2 text-xs font-bold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] transition-all duration-300 hover:border-primary hover:text-white hover:shadow-[0_8px_20px_rgba(0,128,117,0.2)] sm:text-sm"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 -translate-x-full bg-primary transition-transform duration-300 ease-out group-hover:translate-x-0"
              />
              <span className="relative z-10">عرض الكل</span>
              <ArrowLeft
                className="relative z-10 size-4 transition-transform duration-200 group-hover:-translate-x-1"
                strokeWidth={2}
                aria-hidden
              />
            </Link>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {articles.map((article) => (
              <motion.div key={article.id} variants={fadeUp} className="h-full">
                <NewsCard article={article} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
