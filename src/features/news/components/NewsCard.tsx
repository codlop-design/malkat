import { Calendar } from "lucide-react";
import Image from "next/image";

import ReadMoreLink from "@/src/features/news/components/ReadMoreLink";
import type { NewsArticle } from "@/src/features/news/types";

type NewsCardProps = {
  article: NewsArticle;
};

export default function NewsCard({ article }: NewsCardProps) {
  const { slug, title, excerpt, date, imageSrc } = article;

  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-[#E5ECEA] bg-white shadow-[0_8px_28px_rgba(14,63,58,0.06)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-[0_18px_44px_rgba(0,128,117,0.12)]"
      dir="rtl"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-[#D8F3EF]/60 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
      />

      <div className="relative aspect-4/3 w-full overflow-hidden bg-[#EAF4F2]">
        <Image
          src={imageSrc}
          alt={title}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent"
        />
      </div>

      <div className="relative z-1 flex flex-1 flex-col p-5 text-right">
        <time className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/15 bg-[#F4FAF9] px-3 py-1 text-xs font-semibold text-primary">
          <Calendar className="size-3.5" strokeWidth={2} aria-hidden />
          <span>{date}</span>
        </time>

        <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-[#171717] transition-colors duration-200 group-hover:text-primary md:text-lg">
          {title}
        </h3>

        <span
          aria-hidden
          className="my-2.5 block h-0.5 w-8 rounded-full bg-primary/30 transition-all duration-300 group-hover:w-12 group-hover:bg-primary"
        />

        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-[#525252]">
          {excerpt}
        </p>

        <div className="mt-5 flex justify-center">
          <ReadMoreLink href={`/news/all/${slug}`} variant="pill" />
        </div>
      </div>
    </article>
  );
}
