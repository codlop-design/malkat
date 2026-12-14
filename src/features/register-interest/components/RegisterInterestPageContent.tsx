"use client";

import { motion } from "framer-motion";

import InterestForm from "@/src/features/register-interest/components/InterestForm";
import type { RegisterInterestFormOptions } from "@/src/features/register-interest/types";
import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

type RegisterInterestPageContentProps = RegisterInterestFormOptions;

export default function RegisterInterestPageContent(
  props: RegisterInterestPageContentProps,
) {
  return (
    <section className="bg-[#FFFBF7] pb-14 pt-8 md:pb-20 md:pt-10">
      <motion.div
        className="container"
        initial="hidden"
        whileInView="visible"
        viewport={motionViewport}
        variants={staggerContainer(0.1, 0.05)}
      >
        <div className="mx-auto w-full max-w-5xl">
          <motion.div variants={fadeUp}>
            <InterestForm {...props} />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
