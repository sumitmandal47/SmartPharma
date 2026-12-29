"use client";

import { motion } from "framer-motion";
import { CalendarCheck2, CheckCircle2, Layers3, Users } from "lucide-react";
import { HERO_BENEFITS } from "./pricingData";

const BENEFIT_ICONS = [Layers3, Users, CalendarCheck2] as const;

export default function PricingHero() {
  return (
    <section className="relative overflow-hidden bg-white pb-20 pt-14 sm:pb-24 sm:pt-20 lg:pt-22">
      {/* Clean ambient blue radial highlight matching Smart Pharma identity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-5%,rgba(21,101,216,0.12),rgba(231,241,253,0.42)_45%,rgba(255,255,255,0)_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-28 h-64 w-64 rounded-full bg-[#DCEBFF]/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-20 h-64 w-64 rounded-full bg-[#E6F4FF]/70 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-[920px] px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C9DFFA] bg-[#EEF5FF] px-4 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-[#1565D8] shadow-[0_6px_20px_-12px_rgba(21,101,216,0.45)]">
            <span className="h-2 w-2 rounded-full bg-[#13A65E]" />
            Smart Pharma Ultimate Plan
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06, ease: "easeOut" }}
          className="mt-6 text-[2.2rem] font-extrabold leading-[1.1] tracking-[-0.032em] text-[#0A2453] sm:text-[3rem] lg:text-[3.45rem]"
        >
          One Powerful Plan to Manage Your{" "}
          <span className="bg-gradient-to-r from-[#1565D8] via-[#1C73E8] to-[#0A2453] bg-clip-text text-transparent">
            Entire Pharma Business.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12, ease: "easeOut" }}
          className="mx-auto mt-5 max-w-[680px] text-[15.5px] font-medium leading-[1.68] text-[#455A79] sm:text-[17px]"
        >
          Manage retail, wholesale, inventory, multiple companies and branches from
          one intelligent pharma management platform.
        </motion.p>

        {/* Three Core Benefits */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: "easeOut" }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4"
        >
          {HERO_BENEFITS.map((benefit, index) => {
            const Icon = BENEFIT_ICONS[index] ?? CheckCircle2;
            return (
              <div
                key={benefit}
                className="inline-flex items-center gap-2 rounded-full border border-[#DCE8F8] bg-white/95 px-4 py-2 text-[13px] font-bold text-[#0A2453] shadow-[0_8px_22px_-16px_rgba(10,36,83,0.28)] backdrop-blur-sm"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E6F9EE] text-[#0F5F35]">
                  <Icon size={12.5} strokeWidth={2.5} />
                </span>
                <span>{benefit}</span>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
