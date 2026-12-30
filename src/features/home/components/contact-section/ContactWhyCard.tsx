"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

import { fadeUp } from "@/src/lib/motion";

const WHY_CONTACT_REASONS = [
  "تسجيل طفلك في البرنامج",
  "طلب شراكة مؤسسية",
  "استفسارات عامة",
  "اقتراحات وأفكار",
] as const;

export default function ContactWhyCard() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={fadeUp}
      className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
    >
      <h3 className="text-sm font-bold text-[#171717] sm:text-base">
        لماذا تتواصل معنا؟ 👋
      </h3>

      <ul className="flex flex-wrap items-center justify-center gap-2">
        {WHY_CONTACT_REASONS.map((reason) => (
          <li
            key={reason}
            className="rounded-full border border-[#E5ECEA] bg-white px-3.5 py-1.5 text-xs font-medium text-[#525252] shadow-[0_2px_8px_rgba(14,63,58,0.04)] sm:text-sm"
          >
            {reason}
          </li>
        ))}
      </ul>

      <motion.div
        whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -1 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
        transition={{ type: "spring", stiffness: 400, damping: 22 }}
      >
        <Link
          href="/contact"
          className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-primary px-5 py-2 text-xs font-bold text-white shadow-[0_8px_20px_rgba(0,128,117,0.22)] transition-all duration-300 hover:bg-[#006B62] hover:shadow-[0_10px_24px_rgba(0,128,117,0.3)] sm:px-6 sm:py-2.5 sm:text-sm"
        >
          <span>تواصل معنا الآن</span>
          <ArrowLeft
            className="size-4 transition-transform duration-200 group-hover:-translate-x-1"
            strokeWidth={2}
            aria-hidden
          />
        </Link>
      </motion.div>
    </motion.div>
  );
}
