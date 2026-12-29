"use client";

import { Info } from "lucide-react";
import type { BillingCycle } from "./pricingData";

interface PricingHeroProps {
  billing: BillingCycle;
  onBillingChange: (cycle: BillingCycle) => void;
}

export default function PricingHero({ billing, onBillingChange }: PricingHeroProps) {
  const isYearly = billing === "yearly";

  return (
    <section className="relative overflow-hidden border-b border-[#DCE8F8] bg-gradient-to-b from-[#F0F7FF] via-[#F9FCFF] to-white py-16 sm:py-22">
      <div className="mx-auto max-w-[820px] px-4 text-center sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E6] px-4 py-1.5 text-[12px] font-bold text-[#9A5B06] ring-1 ring-[#F4DEB3]">
          <Info size={14} /> Illustrative Pricing Preview — Final Quotes Confirmed on Consultation
        </span>
        <h1 className="mt-5 text-[2.2rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0A2453] sm:text-[3rem]">
          Flexible Plans That Scale With Every Branch
        </h1>
        <p className="mx-auto mt-4 max-w-[640px] text-[16px] leading-[1.6] text-[#455A79]">
          Explore indicative subscription tiers for independent stores, wholesale distributors, and multi-branch networks. Request a tailored quote for official pricing.
        </p>

        <div className="mt-8 flex items-center justify-center">
          <div
            role="group"
            aria-label="Subscription billing cycle"
            className="inline-flex items-center rounded-full border border-[#D4E4F8] bg-[#EEF5FF] p-1"
          >
            <button
              type="button"
              aria-pressed={!isYearly}
              onClick={() => onBillingChange("monthly")}
              className={`rounded-full px-5 py-2 text-[13.5px] font-bold transition cursor-pointer ${
                !isYearly ? "bg-[#1565D8] text-white shadow-sm" : "text-[#1E3354] hover:text-[#1565D8]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              aria-pressed={isYearly}
              onClick={() => onBillingChange("yearly")}
              className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[13.5px] font-bold transition cursor-pointer ${
                isYearly ? "bg-[#1565D8] text-white shadow-sm" : "text-[#1E3354] hover:text-[#1565D8]"
              }`}
            >
              Yearly
              <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${isYearly ? "bg-[#C6F1D6] text-[#0F5F35]" : "bg-[#13A65E]/15 text-[#0F5F35]"}`}>
                ~20% lower
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
