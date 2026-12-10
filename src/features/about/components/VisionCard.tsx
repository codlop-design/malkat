import { CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

export type VisionCardProps = {
  label: string;
  lead: string;
  body?: string;
  bullets: string[];
  icon: ReactNode;
};

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 space-y-2.5 text-right">
      {items.map((line) => (
        <li
          key={line}
          className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/6 px-4 py-3 text-sm leading-relaxed text-white/90 backdrop-blur-xs md:text-base"
        >
          <CheckCircle2
            className="mt-0.5 size-4.5 shrink-0 text-[#8CE9DF]"
            strokeWidth={2}
            aria-hidden
          />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}

export default function VisionCard({
  label,
  lead,
  body,
  bullets,
  icon,
}: VisionCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-white/15 bg-white/8 p-7 text-right text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-white/30 hover:bg-white/12 hover:shadow-[0_20px_48px_rgba(0,0,0,0.22)] md:rounded-[28px] md:p-9">
      {/* Hover shimmer sweep */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-white/16 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
      />

      <div className="relative z-1 mb-6 flex items-center gap-4">
        <div
          className="flex size-15 shrink-0 items-center justify-center rounded-2xl bg-white shadow-[0_10px_24px_rgba(0,0,0,0.16)] ring-6 ring-white/15 transition-transform duration-300 group-hover:scale-105"
          aria-hidden
        >
          {icon}
        </div>
        <span className="inline-flex items-center rounded-full border border-white/20 bg-white/12 px-3.5 py-1 text-xs font-bold text-[#8CE9DF] sm:text-sm">
          {label}
        </span>
      </div>

      <div className="relative z-1 flex flex-1 flex-col">
        <h3 className="text-xl font-bold leading-snug text-white md:text-2xl">
          {lead}
        </h3>

        <span
          aria-hidden
          className="my-4 block h-0.5 w-10 rounded-full bg-[#8CE9DF]/55 transition-all duration-300 group-hover:w-16 group-hover:bg-[#8CE9DF]"
        />

        {body ? (
          <p className="text-[15px] leading-[1.9] text-white/85 md:text-base">
            {body}
          </p>
        ) : null}

        {bullets.length > 0 ? <BulletList items={bullets} /> : null}
      </div>
    </article>
  );
}
