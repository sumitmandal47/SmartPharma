"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { PRICING_FAQS } from "./pricingData";

export default function PricingFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-[1.75rem] font-extrabold text-[#0A2453] sm:text-[2.1rem]">
          Pricing FAQs
        </h2>
        <div className="mt-8 space-y-3">
          {PRICING_FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q} className="overflow-hidden rounded-2xl border border-[#DCE8F8] bg-white">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-bold text-[#0A2453] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown size={18} className={`shrink-0 text-[#1565D8] transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-[#E7F0FA] px-5 py-4 text-[14px] leading-[1.6] text-[#455A79]">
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
