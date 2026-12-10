"use client";

import { motion } from "framer-motion";
import { fadeUp } from "@/src/lib/motion";
import type { ContactDetailItem } from "./types";

type ContactDetailCardProps = {
  item: ContactDetailItem;
};

export default function ContactDetailCard({ item }: ContactDetailCardProps) {
  return (
    <motion.div
      variants={fadeUp}
      className="group relative flex w-full items-center gap-4 overflow-hidden rounded-[22px] border border-[#E5ECEA] bg-white p-5 shadow-[0_6px_22px_rgba(14,63,58,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_14px_34px_rgba(0,128,117,0.12)]"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-[#D8F3EF]/60 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
      />

      <div className="relative z-1 flex size-13 shrink-0 items-center justify-center rounded-2xl bg-[#E8F6F4] text-primary ring-1 ring-primary/15 transition-all duration-300 group-hover:scale-105 group-hover:bg-primary group-hover:text-white">
        <item.icon className="size-5.5" strokeWidth={1.8} aria-hidden />
      </div>

      <div className="relative z-1 min-w-0 flex-1 text-right">
        <p className="text-xs font-semibold text-[#666666] sm:text-sm">
          {item.label}
        </p>
        {item.href ? (
          <a
            href={item.href}
            className="mt-1 block text-balance break-words text-sm font-bold text-[#171717] transition-colors hover:text-primary sm:text-base"
            dir={item.valueDir}
            {...(item.openInNewTab
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {item.value}
          </a>
        ) : (
          <p className="mt-1 text-balance break-words text-sm font-bold text-[#171717] sm:text-base">
            {item.value}
          </p>
        )}
      </div>
    </motion.div>
  );
}
