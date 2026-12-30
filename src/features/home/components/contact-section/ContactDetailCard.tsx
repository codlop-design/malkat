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
      className="group flex flex-col items-center justify-center px-4 py-4 text-center transition-colors duration-200 hover:bg-[#F7FAF9]"
    >
      <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#666666] sm:text-sm">
        <item.icon className="size-3.5 text-primary" strokeWidth={2} aria-hidden />
        <span>{item.label}</span>
      </div>

      {item.href ? (
        <a
          href={item.href}
          className="mt-1 block max-w-full text-balance break-words text-sm font-bold text-[#171717] transition-colors hover:text-primary sm:text-[15px]"
          dir={item.valueDir}
          {...(item.openInNewTab
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {item.value}
        </a>
      ) : (
        <p className="mt-1 max-w-full text-balance break-words text-sm font-bold text-[#171717] sm:text-[15px]">
          {item.value}
        </p>
      )}
    </motion.div>
  );
}
