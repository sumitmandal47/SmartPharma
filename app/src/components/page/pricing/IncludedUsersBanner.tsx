"use client";

import { motion } from "framer-motion";
import { CheckCircle2, UserPlus, Users } from "lucide-react";
import {
  convertAndFormatInrAmount,
  type CountryCurrencyOption,
  type ExchangeRateMap,
} from "./currencyService";
import { ADDITIONAL_USER_MONTHLY_INR, INCLUDED_USERS } from "./pricingData";

interface IncludedUsersBannerProps {
  region: CountryCurrencyOption;
  rates: ExchangeRateMap | null;
}

export default function IncludedUsersBanner({
  region,
  rates,
}: IncludedUsersBannerProps) {
  const extraRate = convertAndFormatInrAmount(
    ADDITIONAL_USER_MONTHLY_INR,
    region,
    rates
  );

  return (
    <section
      aria-label="Included users highlight"
      className="px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1120px]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.38, ease: "easeOut" }}
          className="relative overflow-hidden rounded-[22px] border border-[#BFE6CE] bg-gradient-to-r from-[#ECFBF2] via-[#F2FCF6] to-[#EEF5FF] p-5 shadow-[0_14px_34px_-22px_rgba(15,95,53,0.3)] sm:px-7 sm:py-5.5"
        >
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-3.5 sm:items-center">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#13A65E] text-white shadow-[0_10px_20px_-8px_rgba(19,166,94,0.65)]">
                <Users size={23} strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="text-[1.12rem] font-extrabold tracking-[-0.015em] text-[#0A2453] sm:text-[1.25rem]">
                  Ultimate Plan – Up to {INCLUDED_USERS} Users
                </h2>
                <p className="mt-0.5 text-[13.5px] font-medium text-[#2E5443] sm:text-[14px]">
                  All {INCLUDED_USERS} user accounts are included in your subscription.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-extrabold text-[#0F5F35] shadow-xs ring-1 ring-[#BFE6CE]">
                <CheckCircle2 size={14} className="text-[#13A65E]" />
                1–{INCLUDED_USERS} Users FREE
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-extrabold text-[#0A2453] shadow-xs ring-1 ring-[#CFE2FA] tabular-nums">
                <UserPlus size={14} className="text-[#1565D8]" />
                Extra user: {extraRate.isConverted ? "≈ " : ""}
                {extraRate.formatted} / user / mo
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
