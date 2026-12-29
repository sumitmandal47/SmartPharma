"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Clock, Network } from "lucide-react";

const CHALLENGES = [
  {
    icon: Clock,
    title: "Slow Manual Billing",
    detail:
      "Disconnected desktop tools and paper registers create counter bottlenecks and GST calculation errors during peak hours.",
    impact: "Lost counter speed",
  },
  {
    icon: AlertTriangle,
    title: "Expiry & Stock Blind Spots",
    detail:
      "Without batch-level visibility across branches, fast-moving medicines run out while near-expiry stock piles up silently.",
    impact: "Preventable stock loss",
  },
  {
    icon: Network,
    title: "Fragmented Supplier Reach",
    detail:
      "Finding verified salt alternatives and nearby stockists takes phone calls and guesswork, risking missed prescriptions.",
    impact: "Missed patient sales",
  },
] as const;

export default function HomeChallenges() {
  return (
    <section className="relative bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-[680px] text-center"
        >
          <p className="section-rule text-[14px] font-bold text-[#0A2453]">
            Pharma Business Challenges
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.25rem]">
            Why Disconnected Tools Hold Pharmacies Back
          </h2>
          <p className="mt-3 text-[15px] leading-[1.6] text-[#455A79]">
            Modern medical stores and distributors lose time and margin every day juggling manual registers, siloed billing apps, and incomplete stock data.
          </p>
        </motion.div>

        <div className="mt-11 grid grid-cols-1 gap-5 md:grid-cols-3">
          {CHALLENGES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="relative flex flex-col rounded-2xl border border-[#F0D8D8] bg-gradient-to-b from-[#FFF9F9] to-white p-6 shadow-[0_10px_28px_-20px_rgba(120,30,30,0.14)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEECEC] text-[#C83737]">
                    <Icon size={21} strokeWidth={2.2} />
                  </span>
                  <span className="rounded-full bg-[#FEECEC] px-3 py-1 text-[11px] font-bold text-[#B42323]">
                    {item.impact}
                  </span>
                </div>
                <h3 className="mt-5 text-[17px] font-extrabold text-[#0A2453]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#455A79]">
                  {item.detail}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
