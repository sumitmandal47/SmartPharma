"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { INCLUDED_USERS, PRICING_FAQS } from "./pricingData";

export default function PricingFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="border-t border-[#E3EEFB] bg-[#F8FBFF] py-16 sm:py-20">
      <div className="mx-auto max-w-[840px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="section-rule text-[13.5px] font-bold text-[#0A2453]">
            Pricing Questions
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.15rem]">
            Frequently Asked Pricing Questions
          </h2>
          <p className="mt-2 text-[14.5px] text-[#455A79]">
            Clear answers about the Smart Pharma Ultimate Plan, {INCLUDED_USERS} included users,
            additional user pricing, durations, and currencies.
          </p>
        </div>

        <div className="mt-9 space-y-3">
          {PRICING_FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div
                key={item.q}
                className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
                  open ? "border-[#A9CBF6] shadow-sm" : "border-[#DCE8F8]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left text-[15px] font-bold text-[#0A2453] cursor-pointer sm:px-6"
                >
                  <span>{item.q}</span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                      open
                        ? "bg-[#1565D8] text-white"
                        : "bg-[#EEF5FF] text-[#1565D8]"
                    }`}
                  >
                    <ChevronDown
                      size={16}
                      className={`transition-transform duration-200 ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-[#E7F0FA] px-5 py-4 text-[14px] leading-[1.65] text-[#455A79] sm:px-6">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
