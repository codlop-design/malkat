"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Swiper as SwiperInstance } from "swiper";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";

type NewsArticleGalleryProps = {
  images: string[];
};

function isValidImageSrc(src: string): boolean {
  return (
    src.startsWith("/") ||
    src.startsWith("http://") ||
    src.startsWith("https://")
  );
}

export default function NewsArticleGallery({ images }: NewsArticleGalleryProps) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const galleryImages = useMemo(
    () => images.filter((src) => isValidImageSrc(src)),
    [images],
  );

  useEffect(() => {
    if (!thumbsSwiper || thumbsSwiper.destroyed) return;
    thumbsSwiper.slideTo(activeIndex, 300);
  }, [activeIndex, thumbsSwiper]);

  if (galleryImages.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="group/gallery relative overflow-hidden rounded-[22px] bg-[#EAF4F2]">
        <Swiper
          onSwiper={setSwiper}
          onSlideChange={(instance) => setActiveIndex(instance.activeIndex)}
          speed={450}
          className="overflow-hidden rounded-[22px]"
        >
          {galleryImages.map((src, index) => (
            <SwiperSlide key={`${src}-${index}`}>
              <div className="relative aspect-4/3 w-full bg-[#EAF4F2]">
                <Image
                  src={src}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority={index === 0}
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {galleryImages.length > 1 ? (
          <>
            <span className="pointer-events-none absolute top-3.5 start-3.5 z-10 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
              {activeIndex + 1} / {galleryImages.length}
            </span>

            <button
              type="button"
              onClick={() => swiper?.slidePrev()}
              className="absolute top-1/2 inset-s-3 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#171717] shadow-lg backdrop-blur-md transition-all duration-200 hover:border-primary hover:bg-primary hover:text-white active:scale-95"
              aria-label="الصورة السابقة"
            >
              <ChevronRight className="size-5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => swiper?.slideNext()}
              className="absolute top-1/2 inset-e-3 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#171717] shadow-lg backdrop-blur-md transition-all duration-200 hover:border-primary hover:bg-primary hover:text-white active:scale-95"
              aria-label="الصورة التالية"
            >
              <ChevronLeft className="size-5" strokeWidth={2} />
            </button>
          </>
        ) : null}
      </div>

      {galleryImages.length > 1 ? (
        <div className="overflow-x-clip px-1 py-2">
          <Swiper
            modules={[FreeMode]}
            onSwiper={setThumbsSwiper}
            slidesPerView="auto"
            spaceBetween={12}
            freeMode={{ enabled: true, momentum: true, momentumRatio: 0.6 }}
            grabCursor
            watchOverflow
            speed={350}
            className="overflow-visible!"
          >
            {galleryImages.map((src, index) => (
              <SwiperSlide key={`thumb-${src}-${index}`} className="w-auto!">
                <button
                  type="button"
                  onClick={() => swiper?.slideTo(index)}
                  className={`relative size-20 shrink-0 cursor-pointer overflow-hidden rounded-xl transition-all duration-200 sm:size-24 ${
                    index === activeIndex
                      ? "ring-2 ring-primary ring-offset-2"
                      : "opacity-65 hover:opacity-100"
                  }`}
                  aria-label={`عرض الصورة ${index + 1}`}
                  aria-current={index === activeIndex ? true : undefined}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </button>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      ) : null}
    </div>
  );
}
