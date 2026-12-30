"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

import { useSettings } from "@/src/features/settings";
import { motionViewport, staggerContainer } from "@/src/lib/motion";

import { buildContactDetails } from "./buildContactDetails";
import ContactDetailCard from "./ContactDetailCard";
import ContactWhyCard from "./ContactWhyCard";

export default function ContactInfoPanel() {
  const settings = useSettings();

  const contactDetails = useMemo(
    () => buildContactDetails(settings?.contacts, settings?.location?.map_url),
    [settings?.contacts, settings?.location?.map_url],
  );

  return (
    <motion.div
      className="flex flex-col gap-5"
      initial="hidden"
      whileInView="visible"
      viewport={motionViewport}
      variants={staggerContainer(0.08, 0.08)}
    >
      <div className="grid grid-cols-1 divide-y divide-[#E5ECEA] overflow-hidden rounded-2xl border border-[#E5ECEA] bg-white shadow-[0_6px_24px_rgba(14,63,58,0.05)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-x-reverse lg:divide-[#E5ECEA]">
        {contactDetails.map((item) => (
          <ContactDetailCard key={item.label} item={item} />
        ))}
      </div>

      <ContactWhyCard />
    </motion.div>
  );
}
