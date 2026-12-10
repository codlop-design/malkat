"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";
import type { ContactPageFaq } from "@/src/features/contact/types";
import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

type ContactFAQProps = {
  faqs?: ContactPageFaq[];
};

export default function ContactFAQ({ faqs = [] }: ContactFAQProps) {
  const shouldReduceMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(
    faqs.length > 0 ? "0" : null,
  );

  if (faqs.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white via-[#FAFDFC] to-white py-14 md:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute top-10 start-[6%] size-72 rounded-full bg-primary/6 blur-3xl"
      />

      <div className="relative z-10 container">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <motion.div
            initial={shouldReduceMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={motionViewport}
            variants={staggerContainer(0.08, 0.04)}
            className="flex flex-col gap-3.5"
          >
            <motion.div variants={fadeUp} className="mb-3 space-y-2.5 text-right">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/15 bg-[#F4FAF9] px-4 py-1.5 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] sm:text-sm">
                <HelpCircle className="size-3.5 text-primary" strokeWidth={2} aria-hidden />
                <span>إجابات سريعة</span>
              </span>

              <h2 className="text-2xl font-bold tracking-tight text-[#171717] md:text-3xl">
                الأسئلة الشائعة
              </h2>

              <span
                aria-hidden
                className="block h-1 w-12 rounded-full bg-linear-to-l from-primary to-primary/40"
              />
            </motion.div>

            {faqs.map((item, index) => {
              const id = String(index);
              const isOpen = openId === id;
              const numLabel = String(index + 1).padStart(2, "0");

              return (
                <motion.div
                  key={id}
                  variants={fadeUp}
                  className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? "border-primary/30 bg-[#F4FAF9]/75 shadow-[0_12px_32px_rgba(0,128,117,0.08)]"
                      : "border-[#E5ECEA] bg-white shadow-[0_4px_16px_rgba(14,63,58,0.04)] hover:border-primary/25 hover:bg-[#FAFDFC]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenId((prev) => (prev === id ? null : id))
                    }
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3.5 px-5 py-4 text-right"
                  >
                    <span className="flex flex-1 items-center gap-3">
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-colors duration-200 ${
                          isOpen
                            ? "bg-primary text-white"
                            : "bg-[#E8F6F4] text-primary"
                        }`}
                      >
                        {numLabel}
                      </span>
                      <span
                        className={`flex-1 text-sm leading-relaxed transition-colors md:text-base ${
                          isOpen
                            ? "font-bold text-primary"
                            : "font-semibold text-[#171717]"
                        }`}
                      >
                        {item.question}
                      </span>
                    </span>

                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isOpen
                          ? "rotate-180 bg-primary text-white"
                          : "bg-[#F4FAF9] text-primary"
                      }`}
                    >
                      <ChevronDown
                        className="size-4.5"
                        strokeWidth={2}
                        aria-hidden
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: 0.25,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5">
                          <div
                            className="border-t border-primary/10 pt-3.5 text-sm leading-[1.9] text-[#525252] md:text-base"
                            dangerouslySetInnerHTML={{ __html: item.answer }}
                          />
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.div>

          <motion.div
            className="relative mx-auto flex w-full max-w-[440px] items-center justify-center lg:max-w-[480px]"
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={motionViewport}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative flex w-full items-center justify-center rounded-[32px] border border-primary/10 bg-linear-to-tr from-[#E8F6F4]/70 via-white to-[#FFF8F0]/80 p-6 shadow-[0_20px_54px_rgba(14,63,58,0.08)] sm:p-10">
              <motion.div
                animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <Image
                  src="/faq.svg"
                  width={400}
                  height={400}
                  alt="الأسئلة الشائعة"
                  className="h-auto w-full object-contain"
                />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
