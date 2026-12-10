import Image from "next/image";

export type ValueCardProps = {
  index?: number;
  title: string;
  description: string;
  iconSrc: string;
};

export default function ValueCard({
  index,
  title,
  description,
  iconSrc,
}: ValueCardProps) {
  const formattedIndex =
    typeof index === "number" ? String(index + 1).padStart(2, "0") : null;

  return (
    <article className="group relative flex h-full flex-col items-start overflow-hidden rounded-[24px] border border-[#E5ECEA] bg-white p-6 text-right shadow-[0_8px_28px_rgba(14,63,58,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_18px_44px_rgba(0,128,117,0.12)] md:p-7">
      {/* Hover shimmer sweep */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-[#D8F3EF]/60 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
      />

      <div className="relative z-1 mb-6 flex w-full items-start justify-between gap-3">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#E8F6F4] ring-1 ring-primary/15 transition-all duration-300 group-hover:scale-105 group-hover:bg-primary/15">
          <Image
            src={iconSrc}
            alt=""
            width={36}
            height={36}
            className="size-9 object-contain"
          />
        </div>

        {formattedIndex ? (
          <span className="rounded-full border border-primary/15 bg-[#F4FAF9] px-3 py-1 text-xs font-bold tracking-wider text-primary/75 transition-colors duration-300 group-hover:border-primary/30 group-hover:bg-[#E8F6F4] group-hover:text-primary">
            {formattedIndex}
          </span>
        ) : null}
      </div>

      <h3 className="relative z-1 text-lg font-bold text-[#171717] transition-colors duration-200 group-hover:text-primary md:text-xl">
        {title}
      </h3>

      <span
        aria-hidden
        className="relative z-1 my-3 block h-0.5 w-8 rounded-full bg-primary/30 transition-all duration-300 group-hover:w-14 group-hover:bg-primary"
      />

      <p className="relative z-1 text-sm leading-[1.85] text-[#525252] md:text-base">
        {description}
      </p>
    </article>
  );
}
