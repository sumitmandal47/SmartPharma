"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { EVERYTHING_INCLUDED_ROWS } from "./pricingData";

export default function EverythingIncludedTable() {
  return (
    <section
      id="everything-included"
      className="border-t border-[#E3EEFB] bg-gradient-to-b from-[#F4F9FF] to-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="section-rule text-[13.5px] font-bold text-[#0A2453]">
            No Locked Tiers
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.2rem]">
            Everything Included. No Feature Restrictions.
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.6] text-[#455A79]">
            One Smart Pharma Ultimate Plan gives your business full access to every
            supported module without upgrading between Starter, Professional, or
            Enterprise tiers.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="mt-10 overflow-hidden rounded-[24px] border border-[#CFE2FA] bg-white shadow-[0_20px_50px_-30px_rgba(10,36,83,0.2)]"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr className="bg-gradient-to-r from-[#0A2453] to-[#1565D8] text-[12.5px] font-extrabold uppercase tracking-[0.06em] text-white">
                  <th scope="col" className="px-6 py-4">
                    Feature Name
                  </th>
                  <th scope="col" className="px-6 py-4 text-center">
                    Smart Pharma Ultimate
                  </th>
                  <th scope="col" className="px-6 py-4 text-right">
                    Included Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7F0FA] text-[14px]">
                {EVERYTHING_INCLUDED_ROWS.map((row, idx) => (
                  <tr
                    key={row.name}
                    className={
                      idx % 2 === 0
                        ? "bg-white transition hover:bg-[#F6FAFF]"
                        : "bg-[#F9FCFF] transition hover:bg-[#F2F7FE]"
                    }
                  >
                    <td className="px-6 py-3.5">
                      <p className="font-bold text-[#0A2453]">{row.name}</p>
                      <p className="text-[11.5px] font-medium text-[#526582]">
                        {row.category}
                      </p>
                    </td>
                    <td className="px-6 py-3.5 text-center">
                      <span
                        aria-label="Included in Smart Pharma Ultimate"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#E6F9EE] text-[#0F5F35]"
                      >
                        <Check size={15} strokeWidth={3} />
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C6F1D6]/65 px-3 py-1 text-[12px] font-extrabold text-[#0F5F35]">
                        <Check size={12.5} strokeWidth={3} />
                        Included
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
