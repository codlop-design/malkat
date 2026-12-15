import { Sparkles } from "lucide-react";
import Image from "next/image";

import type { ServicePageSection } from "@/src/features/services/types/servicePage";

type ServicesIntroProps = {
  section: ServicePageSection;
};

export default function ServicesIntro({ section }: ServicesIntroProps) {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white via-[#F7FAF9] to-white py-12 md:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 start-1/2 size-80 -translate-x-1/2 rounded-full bg-primary/6 blur-3xl"
      />

      <div
        className="relative z-10 container flex flex-col items-center gap-8 md:gap-10"
        dir="rtl"
      >
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-3.5 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/90 px-4 py-1.5 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] sm:text-sm">
            <Sparkles className="size-3.5 text-primary" strokeWidth={2} aria-hidden />
            <span>خدماتنا</span>
          </span>

          {section.title ? (
            <h2 className="text-2xl font-bold tracking-tight text-[#171717] md:text-3xl lg:text-[34px]">
              {section.title}
            </h2>
          ) : null}

          <span
            aria-hidden
            className="h-1 w-14 rounded-full bg-linear-to-r from-primary/50 via-primary to-primary/50"
          />

          {section.content ? (
            <p className="max-w-2xl text-sm leading-[1.9] text-[#525252] md:text-base lg:text-lg">
              {section.content}
            </p>
          ) : null}
        </div>

        {section.items.length > 0 ? (
          <ul className="flex w-full max-w-4xl flex-wrap items-stretch justify-center gap-4 md:gap-5">
            {section.items.map((item) => (
              <li
                key={`${item.title}-${item.content}`}
                className="group relative flex min-w-[220px] flex-1 flex-col items-center gap-3 overflow-hidden rounded-2xl border border-[#E5ECEA] bg-white px-5 py-6 text-center shadow-[0_6px_22px_rgba(14,63,58,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_14px_34px_rgba(0,128,117,0.12)]"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-[#D8F3EF]/60 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
                />

                {item.image ? (
                  <div className="relative z-1 flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#E8F6F4] p-3 ring-1 ring-primary/15 transition-transform duration-300 group-hover:scale-105">
                    <Image
                      src={item.image}
                      alt=""
                      width={32}
                      height={32}
                      className="size-8 object-contain"
                      unoptimized
                    />
                  </div>
                ) : null}

                <div className="relative z-1 flex min-w-0 flex-col items-center gap-1">
                  <span className="text-base font-bold text-primary md:text-lg">
                    {item.title}
                  </span>
                  <span className="text-xs font-medium leading-relaxed text-[#525252] sm:text-sm">
                    {item.content}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
