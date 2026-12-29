"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calculator,
  Check,
  Minus,
  Plus,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  convertAndFormatInrAmount,
  formatInrAmount,
  type CountryCurrencyOption,
  type ExchangeRateMap,
} from "./currencyService";
import {
  ADDITIONAL_USER_EXAMPLES,
  ADDITIONAL_USER_MONTHLY_INR,
  INCLUDED_USERS,
  MAX_TOTAL_USERS,
  MIN_TOTAL_USERS,
  QUICK_USER_PRESETS,
  ULTIMATE_FEATURE_GROUPS,
  calculateSubscriptionBreakdown,
  getLocalizedDurationPricing,
  type SubscriptionDurationOption,
} from "./pricingData";

interface DetailedPlanCardProps {
  region: CountryCurrencyOption;
  rates: ExchangeRateMap | null;
  ratesLoading: boolean;
  selectedDuration: SubscriptionDurationOption;
  totalUsers: number;
  onTotalUsersChange: (users: number) => void;
}

export default function DetailedPlanCard({
  region,
  rates,
  ratesLoading,
  selectedDuration,
  totalUsers,
  onTotalUsersChange,
}: DetailedPlanCardProps) {
  const breakdown = calculateSubscriptionBreakdown(selectedDuration, totalUsers);
  const baseLocalized = getLocalizedDurationPricing(
    selectedDuration,
    region,
    rates
  );

  const extraPerUserMonthlyConv = convertAndFormatInrAmount(
    ADDITIONAL_USER_MONTHLY_INR,
    region,
    rates
  );
  const extraMonthlyConv = convertAndFormatInrAmount(
    breakdown.extraMonthlyCost,
    region,
    rates
  );
  const extraSubConv = convertAndFormatInrAmount(
    breakdown.extraSubscriptionCost,
    region,
    rates
  );
  const totalPayableConv = convertAndFormatInrAmount(
    breakdown.totalPayableInr,
    region,
    rates
  );
  const effectiveMonthlyConv = convertAndFormatInrAmount(
    breakdown.effectiveMonthlyTotal,
    region,
    rates
  );

  const isForeignLoading =
    !region.isBaseCurrency && ratesLoading && !totalPayableConv.isConverted;

  const chooseHref = `/contact?plan=ultimate&duration=${selectedDuration.duration}m&users=${breakdown.totalUsers}&currency=${region.currency}&country=${region.countryCode}`;
  const demoHref = `/contact?plan=ultimate&intent=demo&duration=${selectedDuration.duration}m&users=${breakdown.totalUsers}&country=${region.countryCode}`;

  const handleNumericInput = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      onTotalUsersChange(MIN_TOTAL_USERS);
      return;
    }
    onTotalUsersChange(Math.max(MIN_TOTAL_USERS, Math.min(MAX_TOTAL_USERS, parsed)));
  };

  return (
    <section
      id="ultimate-plan"
      className="relative z-10 isolate scroll-mt-[96px] bg-gradient-to-b from-white via-[#F6FAFF] to-white py-10 sm:py-14"
    >
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
        <motion.article
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="overflow-hidden rounded-[32px] border border-[#B5D2F6] bg-white shadow-[0_32px_80px_-34px_rgba(10,36,83,0.28)] ring-1 ring-[#E8F2FD]"
        >
          {/* Premium Navy-to-Blue Header */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#071E46] via-[#0B2D6B] to-[#1565D8] p-7 text-white sm:p-9 lg:p-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-[#38BDF8]/15 blur-3xl"
            />

            <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              {/* Left: Plan Identity */}
              <div className="max-w-[540px]">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#13A65E] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-white shadow-sm">
                    <Sparkles size={12} />
                    All-In-One Plan
                  </span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-sky-100 ring-1 ring-white/20">
                    {selectedDuration.label} Term
                  </span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-sky-100 ring-1 ring-white/20">
                    {baseLocalized.isRateUnavailable
                      ? "INR ₹ (fallback)"
                      : region.label}
                  </span>
                </div>

                <h2 className="mt-4 text-[2rem] font-extrabold leading-[1.12] tracking-[-0.025em] sm:text-[2.5rem]">
                  Smart Pharma Ultimate
                </h2>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-sky-100/90 sm:text-[16px]">
                  Everything your pharma business needs to operate, manage and grow.
                </p>

                <div className="mt-6 flex flex-wrap gap-3 text-[13px] font-semibold text-sky-50">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                    <Users size={14} className="text-[#86EFAC]" />
                    {INCLUDED_USERS} Users Included FREE
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                    <UserPlus size={14} className="text-[#93C5FD]" />
                    +{extraPerUserMonthlyConv.isConverted ? "≈ " : ""}
                    {extraPerUserMonthlyConv.formatted} / extra user / mo
                  </span>
                </div>
              </div>

              {/* Right: Live Total Payable Box */}
              <div className="w-full shrink-0 rounded-2xl border border-white/25 bg-white/12 p-6 backdrop-blur-md lg:w-[375px]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.09em] text-sky-200">
                    Total Payable Amount
                  </p>
                  {baseLocalized.baseInrSavings > 0 && (
                    <span className="rounded-full bg-[#C6F1D6] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0F5F35] tabular-nums">
                      Save {baseLocalized.isConverted ? "≈ " : ""}
                      {baseLocalized.savingsDisplay}
                    </span>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${region.currency}-${selectedDuration.duration}-${breakdown.totalUsers}-${totalPayableConv.isConverted}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                  >
                    {isForeignLoading ? (
                      <div className="my-3 space-y-2">
                        <div className="h-10 w-44 animate-pulse rounded-lg bg-white/20" />
                        <div className="h-4 w-32 animate-pulse rounded bg-white/15" />
                      </div>
                    ) : (
                      <>
                        <div className="mt-2 flex flex-wrap items-baseline gap-2">
                          <span className="text-[2.35rem] font-extrabold leading-none tracking-[-0.03em] tabular-nums sm:text-[2.6rem]">
                            {totalPayableConv.isConverted ? "≈ " : ""}
                            {totalPayableConv.formatted}
                          </span>
                          <span className="text-[13px] font-semibold text-sky-100/80">
                            {selectedDuration.periodSuffix}
                          </span>
                        </div>
                        <p className="mt-2 text-[13.5px] font-bold text-[#93C5FD] tabular-nums">
                          {effectiveMonthlyConv.isConverted ? "≈ " : ""}
                          {effectiveMonthlyConv.formatted} / month effective (
                          {breakdown.totalUsers} users)
                        </p>
                        {totalPayableConv.isConverted && (
                          <p className="mt-1 text-[11.5px] text-sky-100/75 tabular-nums">
                            Base INR total: {formatInrAmount(breakdown.totalPayableInr)}
                          </p>
                        )}
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>

                <dl className="mt-4 space-y-2 border-t border-white/15 pt-4 text-[12.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-sky-100/80">
                      Base plan ({selectedDuration.label}, 5 users)
                    </dt>
                    <dd className="font-bold text-white tabular-nums">
                      {baseLocalized.isConverted ? "≈ " : ""}
                      {baseLocalized.totalDisplay}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-sky-100/80">
                      Extra users ({breakdown.additionalUsers} ×{" "}
                      {selectedDuration.duration} mo)
                    </dt>
                    <dd className="font-bold text-white tabular-nums">
                      {breakdown.additionalUsers === 0
                        ? "Included FREE"
                        : `${extraSubConv.isConverted ? "≈ " : ""}${extraSubConv.formatted}`}
                    </dd>
                  </div>
                </dl>

                <Link
                  href={chooseHref}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-[14.5px] font-extrabold text-[#0A2453] shadow-[0_14px_28px_-12px_rgba(0,0,0,0.45)] transition hover:-translate-y-0.5 hover:bg-[#EEF5FF]"
                >
                  Choose Ultimate Plan
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-6 sm:p-9 lg:p-11">
            {/* Interactive Additional User Calculator */}
            <div className="rounded-[24px] border border-[#CFE2FA] bg-gradient-to-br from-[#F4F9FF] via-[#F9FCFF] to-white p-5 sm:p-7">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1565D8] text-white shadow-sm">
                    <Calculator size={19} />
                  </span>
                  <div>
                    <h3 className="text-[17px] font-extrabold text-[#0A2453] sm:text-[18.5px]">
                      Interactive Additional User Calculator
                    </h3>
                    <p className="text-[12.5px] font-medium text-[#526582]">
                      Adjust total team members — first {INCLUDED_USERS} users are always
                      FREE.
                    </p>
                  </div>
                </div>
                <span className="inline-flex w-fit items-center rounded-full bg-[#E6F9EE] px-3 py-1 text-[12px] font-extrabold text-[#0F5F35] tabular-nums">
                  {extraPerUserMonthlyConv.isConverted ? "≈ " : ""}
                  {extraPerUserMonthlyConv.formatted} per extra user / month
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                {/* Left Controls */}
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex flex-col gap-4 rounded-2xl border border-[#DCE8F8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <label
                        htmlFor="ultimate-total-users"
                        className="text-[13px] font-extrabold uppercase tracking-[0.06em] text-[#1565D8]"
                      >
                        Total Users Needed
                      </label>
                      <p className="mt-0.5 text-[12px] text-[#526582]">
                        Choose between {MIN_TOTAL_USERS} and {MAX_TOTAL_USERS} users
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease total users"
                        disabled={breakdown.totalUsers <= MIN_TOTAL_USERS}
                        onClick={() =>
                          onTotalUsersChange(Math.max(MIN_TOTAL_USERS, breakdown.totalUsers - 1))
                        }
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#CFE2FA] bg-[#F4F9FF] text-[#0A2453] transition hover:border-[#1565D8] hover:bg-[#1565D8] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus size={16} strokeWidth={2.6} />
                      </button>

                      <input
                        id="ultimate-total-users"
                        type="number"
                        min={MIN_TOTAL_USERS}
                        max={MAX_TOTAL_USERS}
                        value={breakdown.totalUsers}
                        onChange={(e) => handleNumericInput(e.target.value)}
                        className="h-10 w-20 rounded-xl border border-[#CFE2FA] bg-white text-center text-[18px] font-extrabold text-[#0A2453] tabular-nums outline-none focus:border-[#1565D8] focus:ring-2 focus:ring-[#1565D8]/20"
                      />

                      <button
                        type="button"
                        aria-label="Increase total users"
                        disabled={breakdown.totalUsers >= MAX_TOTAL_USERS}
                        onClick={() =>
                          onTotalUsersChange(Math.min(MAX_TOTAL_USERS, breakdown.totalUsers + 1))
                        }
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#CFE2FA] bg-[#F4F9FF] text-[#0A2453] transition hover:border-[#1565D8] hover:bg-[#1565D8] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus size={16} strokeWidth={2.6} />
                      </button>
                    </div>
                  </div>

                  {/* Slider */}
                  <div className="px-1">
                    <input
                      type="range"
                      aria-label="Slide to select total users"
                      min={MIN_TOTAL_USERS}
                      max={MAX_TOTAL_USERS}
                      value={breakdown.totalUsers}
                      onChange={(e) => onTotalUsersChange(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#D8E7FA] accent-[#1565D8]"
                    />
                    <div className="mt-2 flex flex-wrap gap-2">
                      {QUICK_USER_PRESETS.map((preset) => {
                        const active = breakdown.totalUsers === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => onTotalUsersChange(preset)}
                            className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-bold tabular-nums transition ${
                              active
                                ? "bg-[#0A2453] text-white shadow-sm"
                                : "border border-[#CFE2FA] bg-white text-[#2A4266] hover:border-[#1565D8] hover:text-[#1565D8]"
                            }`}
                          >
                            {preset} Users
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Included vs Additional Split Cards */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex items-center justify-between rounded-xl border border-[#BFE6CE] bg-[#ECFBF2] px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <UserCheck size={18} className="text-[#0F5F35]" />
                        <div>
                          <p className="text-[11px] font-extrabold uppercase tracking-[0.05em] text-[#0F5F35]">
                            Included Users
                          </p>
                          <p className="text-[16px] font-extrabold text-[#0A2453] tabular-nums">
                            {breakdown.includedUsers} Users
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#0F5F35]">
                        FREE
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-[#CFE2FA] bg-[#EEF5FF] px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <UserPlus size={18} className="text-[#1565D8]" />
                        <div>
                          <p className="text-[11px] font-extrabold uppercase tracking-[0.05em] text-[#1565D8]">
                            Additional Users
                          </p>
                          <p className="text-[16px] font-extrabold text-[#0A2453] tabular-nums">
                            {breakdown.additionalUsers}{" "}
                            {breakdown.additionalUsers === 1 ? "User" : "Users"}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#1565D8] tabular-nums">
                        {breakdown.additionalUsers === 0
                          ? `${extraMonthlyConv.formatted}/mo`
                          : `${extraMonthlyConv.isConverted ? "≈ " : ""}${extraMonthlyConv.formatted}/mo`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Pricing Formula Breakdown + Quick Examples */}
                <div className="space-y-4 lg:col-span-5">
                  <div className="rounded-2xl border border-[#DCE8F8] bg-white p-4">
                    <p className="text-[11.5px] font-extrabold uppercase tracking-[0.07em] text-[#1565D8]">
                      Live Calculation Breakdown
                    </p>
                    <dl className="mt-3 space-y-2.5 text-[13px]">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#455A79]">
                          Subscription ({selectedDuration.label})
                        </dt>
                        <dd className="font-bold text-[#0A2453] tabular-nums">
                          {baseLocalized.isConverted ? "≈ " : ""}
                          {baseLocalized.totalDisplay}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#455A79]">
                          Monthly base equivalent
                        </dt>
                        <dd className="font-bold text-[#0A2453] tabular-nums">
                          {baseLocalized.isConverted ? "≈ " : ""}
                          {baseLocalized.monthlyDisplay}/mo
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#455A79]">
                          Extra monthly ({breakdown.additionalUsers} ×{" "}
                          {extraPerUserMonthlyConv.formatted})
                        </dt>
                        <dd className="font-bold text-[#0A2453] tabular-nums">
                          {breakdown.additionalUsers === 0
                            ? "Included"
                            : `${extraMonthlyConv.isConverted ? "≈ " : ""}${extraMonthlyConv.formatted}/mo`}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#455A79]">
                          Extra for {selectedDuration.duration} months
                        </dt>
                        <dd className="font-bold text-[#0A2453] tabular-nums">
                          {breakdown.additionalUsers === 0
                            ? "Included"
                            : `${extraSubConv.isConverted ? "≈ " : ""}${extraSubConv.formatted}`}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2 border-t border-[#E6EFFA] pt-2.5">
                        <dt className="font-extrabold text-[#0A2453]">
                          Total Payable
                        </dt>
                        <dd className="text-[1.15rem] font-extrabold text-[#1565D8] tabular-nums">
                          {totalPayableConv.isConverted ? "≈ " : ""}
                          {totalPayableConv.formatted}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Quick Reference Table */}
                  <div className="overflow-hidden rounded-2xl border border-[#DCE8F8] bg-white">
                    <div className="bg-[#F2F7FE] px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#0A2453]">
                      Additional User Pricing Examples
                    </div>
                    <ul className="divide-y divide-[#EEF3FA] text-[12.5px]">
                      {ADDITIONAL_USER_EXAMPLES.map((ex) => {
                        const exAdditional = Math.max(0, ex.totalUsers - INCLUDED_USERS);
                        const exMonthly = exAdditional * ADDITIONAL_USER_MONTHLY_INR;
                        const exMonthlyConv = convertAndFormatInrAmount(
                          exMonthly,
                          region,
                          rates
                        );
                        const isSelected = breakdown.totalUsers === ex.totalUsers;
                        return (
                          <li key={ex.totalUsers}>
                            <button
                              type="button"
                              onClick={() => onTotalUsersChange(ex.totalUsers)}
                              className={`flex w-full cursor-pointer items-center justify-between px-4 py-2 text-left transition ${
                                isSelected
                                  ? "bg-[#EEF5FF] font-extrabold text-[#0A2453]"
                                  : "text-[#334A6B] hover:bg-[#F8FBFF]"
                              }`}
                            >
                              <span>{ex.label}</span>
                              <span
                                className={`tabular-nums ${
                                  exAdditional === 0
                                    ? "font-bold text-[#0F5F35]"
                                    : "font-semibold text-[#1565D8]"
                                }`}
                              >
                                {exAdditional === 0
                                  ? "Included"
                                  : `${exMonthlyConv.isConverted ? "≈ " : ""}${exMonthlyConv.formatted} extra/month`}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 6: All Included Features (Professional Two-Column Grid) */}
            <div className="mt-10 border-t border-[#E6EFFA] pt-9">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.09em] text-[#1565D8]">
                    Complete Product Suite
                  </p>
                  <h3 className="mt-1 text-[1.45rem] font-extrabold tracking-[-0.02em] text-[#0A2453] sm:text-[1.7rem]">
                    All Included Features
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F9EE] px-3.5 py-1 text-[12px] font-extrabold text-[#0F5F35]">
                  <Check size={13} strokeWidth={3} />
                  Every Feature Unlocked
                </span>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
                {ULTIMATE_FEATURE_GROUPS.map((group) => {
                  const GroupIcon = group.icon;
                  return (
                    <div
                      key={group.id}
                      className="rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF]/75 p-5 sm:p-6"
                    >
                      <div className="flex items-center gap-2.5 border-b border-[#E3EEFB] pb-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#1565D8] shadow-xs ring-1 ring-[#DCE8F8]">
                          <GroupIcon size={18} strokeWidth={2.2} />
                        </span>
                        <h4 className="text-[15.5px] font-extrabold text-[#0A2453]">
                          {group.title}
                        </h4>
                      </div>

                      <ul className="mt-4 space-y-2.5">
                        {group.items.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-2.5 text-[14px] leading-[1.45] text-[#243B5E]"
                          >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6F9EE] text-[#0F5F35]">
                              <Check size={12} strokeWidth={3} />
                            </span>
                            <span className="font-medium">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Row */}
            <div className="mt-9 flex flex-col gap-3 border-t border-[#E6EFFA] pt-7 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href={chooseHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1565D8] to-[#0E56C9] px-8 py-3.5 text-[14.5px] font-extrabold text-white shadow-[0_14px_28px_-12px_rgba(21,101,216,0.65)] transition hover:-translate-y-0.5 hover:brightness-105"
                >
                  Choose Ultimate Plan
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href={demoHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CFE2FA] bg-[#EEF5FF] px-6 py-3.5 text-[14px] font-extrabold text-[#0A2453] transition hover:border-[#1565D8] hover:bg-white"
                >
                  Request a Demo
                </Link>
              </div>

              <p className="text-[12.5px] font-medium text-[#526582]">
                Applicable GST confirmed at checkout · No hidden module locks
              </p>
            </div>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
