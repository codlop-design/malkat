"use client";

import ContactInfoPanel from "./ContactInfoPanel";
import ContactSectionHeader from "./ContactSectionHeader";

export default function ContactSection() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white via-[#F4FAF9] to-[#FAFDFC] py-16 md:py-22">
      {/* Ambient decorative glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 start-[8%] size-72 rounded-full bg-primary/8 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 end-[8%] size-80 rounded-full bg-[#FAD9B4]/25 blur-3xl"
      />

      <div className="relative z-10 container">
        <ContactSectionHeader />
        <ContactInfoPanel />
      </div>
    </section>
  );
}
