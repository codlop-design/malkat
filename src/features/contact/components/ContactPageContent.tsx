"use client";

import { motion, useReducedMotion } from "framer-motion";

import ContactFAQ from "@/src/features/contact/components/ContactFAQ";
import ContactForm from "@/src/features/contact/components/ContactForm";
import ContactInfo from "@/src/features/contact/components/ContactInfo";
import ContactIntro from "@/src/features/contact/components/ContactIntro";
import ContactSocialLinks from "@/src/features/contact/components/ContactSocialLinks";
import type { ContactPageData, ContactType } from "@/src/features/contact/types";
import type { LookupOption } from "@/src/features/register-interest/types";
import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

type ContactPageContentProps = {
  data: ContactPageData | null;
  contactTypes: ContactType[];
  organizationTypes: LookupOption[];
};

export default function ContactPageContent({
  data,
  contactTypes,
  organizationTypes,
}: ContactPageContentProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <>
      <ContactIntro />

      <section className="relative overflow-hidden bg-linear-to-b from-white via-[#F4FAF9] to-white pt-2 pb-16 md:pb-22">
        <div
          aria-hidden
          className="pointer-events-none absolute top-10 start-[6%] size-72 rounded-full bg-primary/6 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-10 end-[6%] size-80 rounded-full bg-[#FAD9B4]/20 blur-3xl"
        />

        <motion.div
          className="relative z-10 container"
          dir="rtl"
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={motionViewport}
          variants={staggerContainer(0.1, 0.05)}
        >
          <div className="grid gap-8 lg:grid-cols-[minmax(300px,1fr)_minmax(0,1.65fr)] lg:items-start">
            <motion.div variants={fadeUp} className="min-w-0">
              <ContactInfo contacts={data?.contacts} />
            </motion.div>
            <motion.div
              variants={fadeUp}
              className="min-w-0 rounded-[28px] border border-[#E5ECEA] bg-white p-1 shadow-[0_18px_48px_rgba(14,63,58,0.07)]"
            >
              <ContactForm
                contactTypes={contactTypes}
                organizationTypes={organizationTypes}
                variant="page"
              />
            </motion.div>
          </div>
        </motion.div>
      </section>

      <ContactSocialLinks social={data?.social_media} />
      <ContactFAQ faqs={data?.faqs} />
    </>
  );
}
