"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BillingCycle } from "./pricingData";

interface BranchEstimatorProps {
  billing: BillingCycle;
}

export default function BranchEstimator({ billing }: BranchEstimatorProps) {
  const [extraBranches, setExtraBranches] = useState(3);
  const isYearly = billing === "yearly";
  const rate = isYearly ? 399 : 499;
  const total = extraBranches * rate;

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#CFE2FA] bg-gradient-to-br from-[#EEF5FF] to-white p-7 sm:p-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
                Additional Branch Estimator (Illustrative)
              </p>
              <h2 className="mt-2 text-[1.55rem] font-extrabold text-[#0A2453] sm:text-[1.85rem]">
                Expanding to More Outlets?
              </h2>
              <p className="mt-2 text-[14px] text-[#455A79]">
                Adjust the slider to estimate indicative add-on branch cost using an illustrative rate of ₹{rate}/branch/month ({isYearly ? "yearly" : "monthly"} view).
              </p>
              <div className="mt-6">
                <div className="flex justify-between text-[13px] font-bold text-[#0A2453]">
                  <span>Additional Branches</span>
                  <span className="text-[#1565D8]">
                    {extraBranches} {extraBranches === 1 ? "branch" : "branches"}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={extraBranches}
                  onChange={(e) => setExtraBranches(Number(e.target.value))}
                  aria-label="Number of additional branches"
                  className="mt-2.5 h-2 w-full cursor-pointer accent-[#1565D8]"
                />
                <div className="mt-1 flex justify-between text-[11px] font-semibold text-[#526582]">
                  <span>1</span>
                  <span>10</span>
                  <span>20</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0A2453] p-6 text-center text-white">
              <p className="text-xs font-bold uppercase tracking-[0.06em] text-sky-200/80">
                Illustrative Monthly Add-On
              </p>
              <p className="mt-2 text-[2.25rem] font-extrabold tabular-nums">
                ₹{total.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11.5px] text-sky-100/75">Estimate only · Volume quotes available</p>
              <Link
                href="/contact"
                className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-[13px] font-extrabold text-[#0A2453] hover:bg-[#EFF6FF]"
              >
                Confirm Official Quote <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
