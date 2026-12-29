"use client";

import { motion } from "framer-motion";

export default function AboutHero() {
  return (
    <section className="relative overflow-hidden border-b border-[#DCE8F8] bg-gradient-to-b from-[#EEF5FF] via-[#F8FBFF] to-white py-16 sm:py-22 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage: "radial-gradient(rgba(21,101,216,0.16) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, #000 15%, transparent 100%)",
        }}
      />
      <div className="relative z-10 mx-auto max-w-[920px] px-4 text-center sm:px-6 lg:px-8">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center rounded-full bg-[#C6F1D6] px-4 py-1.5 text-[12.5px] font-bold text-[#0F5F35]"
        >
          About Smart Pharma Network · Infozy SMS
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.06 }}
          className="mt-5 text-[2.2rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0A2453] sm:text-[3rem] lg:text-[3.35rem]"
        >
          Purpose-Built Technology for the People Behind Every Prescription
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.12 }}
          className="mx-auto mt-5 max-w-[680px] text-[16px] leading-[1.65] font-medium text-[#455A79] sm:text-[17.5px]"
        >
          We believe pharmacies, stockists, and distributors deserve cloud software that is as dependable, connected, and precise as the healthcare ecosystem they serve.
        </motion.p>
      </div>
    </section>
  );
}
