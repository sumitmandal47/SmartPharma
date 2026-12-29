"use client";

import { motion } from "framer-motion";
import { BUSINESS_BENEFITS } from "./pricingData";

export default function BusinessBenefits() {
  return (
    <section
      id="business-benefits"
      className="border-t border-[#E3EEFB] bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="section-rule text-[13.5px] font-bold text-[#0A2453]">
            Why Choose Ultimate
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.2rem]">
            One Platform. Complete Pharma Business Control.
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.6] text-[#455A79]">
            Designed specifically for Indian and global pharmacies, distributors, and
            multi-branch chains seeking speed, visibility, and accuracy.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BUSINESS_BENEFITS.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.36, delay: idx * 0.05, ease: "easeOut" }}
                className="flex flex-col rounded-2xl border border-[#DCE8F8] bg-gradient-to-b from-[#F8FBFF] to-white p-6 shadow-[0_12px_28px_-22px_rgba(10,36,83,0.2)] transition hover:-translate-y-0.5 hover:border-[#A8C9F6] hover:shadow-[0_18px_36px_-22px_rgba(21,101,216,0.26)]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1565D8] ring-1 ring-[#DCE8F8]">
                  <Icon size={22} strokeWidth={2.2} />
                </span>
                <h3 className="mt-4 text-[16px] font-extrabold leading-[1.35] text-[#0A2453]">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[#455A79]">
                  {benefit.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
