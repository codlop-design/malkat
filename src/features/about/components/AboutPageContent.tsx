"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

import { motionViewport, staggerContainer } from "@/src/lib/motion";
import { cn } from "@/src/lib/utils";
import type { AboutUsSection } from "@/src/features/about/types";

type AboutPageContentProps = {
  sections: AboutUsSection[];
};

function makeSlideVariant(offsetX: number) {
  return {
    hidden: { opacity: 0, x: offsetX },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
    },
  };
}

function SectionHeading({
  title,
  icon,
}: {
  title: string;
  icon?: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3.5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-[#E8F6F4] p-2.5 shadow-[0_6px_18px_rgba(0,128,117,0.08)]">
          <Image
            src={icon || "/story.svg"}
            alt=""
            width={28}
            height={28}
            className="size-7 object-contain"
            aria-hidden
          />
        </span>
        <h2 className="text-2xl font-bold tracking-tight text-[#171717] md:text-3xl lg:text-[34px]">
          {title}
        </h2>
      </div>
      <span
        aria-hidden
        className="block h-1 w-12 rounded-full bg-linear-to-l from-primary to-primary/40"
      />
    </div>
  );
}

function AboutTextBlock({
  section,
  fromX,
  className,
}: {
  section: AboutUsSection;
  fromX: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const slideVariant = makeSlideVariant(fromX);

  return (
    <motion.div
      className={cn("space-y-5 text-right", className)}
      initial={shouldReduceMotion ? "visible" : "hidden"}
      whileInView="visible"
      viewport={motionViewport}
      variants={staggerContainer(0.14, 0.04)}
    >
      <motion.div variants={slideVariant}>
        <SectionHeading title={section.title} icon={section.icon} />
      </motion.div>
      <motion.p
        variants={slideVariant}
        className="whitespace-pre-line text-base leading-[1.95] text-[#525252] md:text-lg"
      >
        {section.content}
      </motion.p>
    </motion.div>
  );
}

function AboutImageBlock({
  src,
  alt,
  fromX,
  priority,
  className,
}: {
  src: string;
  alt: string;
  fromX: number;
  priority?: boolean;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn("relative mx-auto w-full max-w-[540px]", className)}
      initial={shouldReduceMotion ? false : { opacity: 0, x: fromX, scale: 0.96 }}
      whileInView={{ opacity: 1, x: 0, scale: 1 }}
      viewport={motionViewport}
      transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-3 rounded-[32px] border border-dashed border-primary/20"
      />
      <div className="relative overflow-hidden rounded-[28px] bg-linear-to-tr from-[#E8F6F4] via-white to-[#FFF8F0] p-3 shadow-[0_20px_54px_rgba(14,63,58,0.1)] ring-1 ring-primary/10 sm:p-4">
        <div className="relative aspect-5/4 w-full overflow-hidden rounded-[20px]">
          <Image
            src={src}
            alt={alt}
            fill
            className="object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
            sizes="(max-width: 1024px) 100vw, 45vw"
            priority={priority}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default function AboutPageContent({ sections }: AboutPageContentProps) {
  if (!sections.length) {
    return null;
  }

  const [intro, story] = sections;

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white via-[#FAFDFC] to-white py-12 md:py-18">
      {/* Ambient decorative glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-10 end-[6%] size-72 rounded-full bg-primary/6 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-10 start-[6%] size-80 rounded-full bg-[#FAD9B4]/25 blur-3xl"
      />

      <div className="relative z-10 container space-y-16 md:space-y-24">
        {intro ? (
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <AboutTextBlock section={intro} fromX={52} />
            {intro.image ? (
              <AboutImageBlock
                src={intro.image}
                alt={intro.title}
                fromX={-52}
                priority
              />
            ) : null}
          </div>
        ) : null}

        {story ? (
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <AboutTextBlock
              section={story}
              fromX={-52}
              className="lg:order-2"
            />
            {story.image ? (
              <AboutImageBlock
                src={story.image}
                alt={story.title}
                fromX={52}
                className="lg:order-1"
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
