"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Clock3,
  Globe2,
  Info,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  COUNTRY_CURRENCY_OPTIONS,
  formatInrAmount,
  type CountryCode,
  type CountryCurrencyOption,
  type ExchangeRateMap,
} from "./currencyService";
import {
  BASE_MONTHLY_RATE_INR,
  SUBSCRIPTION_DURATIONS,
  getLocalizedDurationPricing,
  type DurationId,
  type SubscriptionDurationOption,
} from "./pricingData";

interface PricingConfigPanelProps {
  region: CountryCurrencyOption;
  regionSource: "default" | "auto" | "manual";
  detectingCountry: boolean;
  onCountryChange: (countryCode: CountryCode) => void;
  selectedDuration: SubscriptionDurationOption;
  onDurationChange: (duration: DurationId) => void;
  rates: ExchangeRateMap | null;
  ratesLoading: boolean;
  ratesError: string | null;
  ratesUpdatedAt: number | null;
  ratesProvider: string | null;
  onRetryRates: () => void;
}

export default function PricingConfigPanel({
  region,
  regionSource,
  detectingCountry,
  onCountryChange,
  selectedDuration,
  onDurationChange,
  rates,
  ratesLoading,
  ratesError,
  ratesUpdatedAt,
  ratesProvider,
  onRetryRates,
}: PricingConfigPanelProps) {
  const summary = getLocalizedDurationPricing(selectedDuration, region, rates);
  const showRateWarning = !region.isBaseCurrency && summary.isRateUnavailable;
  const formattedUpdatedAt = ratesUpdatedAt
    ? new Date(ratesUpdatedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <section
      id="pricing-config"
      aria-label="Country, currency, and subscription duration"
      className="relative z-20 -mt-12 px-4 pb-8 sm:-mt-14 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1120px]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14, ease: "easeOut" }}
          className="overflow-hidden rounded-[28px] border border-[#CFE2FA] bg-white shadow-[0_26px_64px_-28px_rgba(10,36,83,0.22)] ring-1 ring-[#EEF5FF]"
        >
          {/* Top accent bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#0A2453] via-[#1565D8] to-[#1C73E8]" />

          <div className="p-6 sm:p-8 lg:p-9">
            {/* Step 1: Country & Currency Selector */}
            <div className="border-b border-[#E7F0FA] pb-7">
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.09em] text-[#1565D8]">
                    <Globe2 size={14} /> Step 1 · Country &amp; Currency
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2.5">
                    <h2 className="text-[17.5px] font-extrabold text-[#0A2453] sm:text-[19.5px]">
                      Choose Your Preferred Currency
                    </h2>
                    {detectingCountry ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1565D8]">
                        <Loader2 size={11} className="animate-spin" /> Detecting country…
                      </span>
                    ) : regionSource === "auto" ? (
                      <span className="inline-flex items-center rounded-full bg-[#E6F9EE] px-2.5 py-0.5 text-[11px] font-bold text-[#0F5F35]">
                        Auto-detected: {region.countryName}
                      </span>
                    ) : regionSource === "manual" ? (
                      <span className="inline-flex items-center rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1565D8]">
                        Selected: {region.shortLabel}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Dropdown selector */}
                <div className="w-full sm:w-auto">
                  <label htmlFor="spn-country-select" className="sr-only">
                    Select country and currency
                  </label>
                  <select
                    id="spn-country-select"
                    value={region.countryCode}
                    onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                    className="w-full cursor-pointer rounded-xl border border-[#CFE2FA] bg-[#F4F9FF] px-4 py-2.5 text-[13.5px] font-bold text-[#0A2453] outline-none transition focus:border-[#1565D8] focus:bg-white sm:w-[250px]"
                  >
                    {COUNTRY_CURRENCY_OPTIONS.map((opt) => (
                      <option key={opt.countryCode} value={opt.countryCode}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pill buttons for instant switching */}
              <div
                role="radiogroup"
                aria-label="Currency selector"
                className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-[#D4E4F8] bg-[#F2F7FE] p-1.5 sm:flex sm:flex-wrap sm:items-center"
              >
                {COUNTRY_CURRENCY_OPTIONS.map((item) => {
                  const active = item.countryCode === region.countryCode;
                  return (
                    <button
                      key={item.countryCode}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onCountryChange(item.countryCode)}
                      className={`relative cursor-pointer rounded-xl px-3.5 py-2.5 text-[12.5px] font-extrabold transition-colors sm:px-5 sm:text-[13px] ${
                        active
                          ? "text-white"
                          : "text-[#2A4266] hover:text-[#1565D8]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="ultimate-currency-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-[#0A2453] shadow-[0_8px_18px_-8px_rgba(10,36,83,0.65)]"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">
                        {item.countryName} – {item.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Three Subscription Duration Selection Cards */}
            <div className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.09em] text-[#1565D8]">
                  <Clock3 size={14} /> Step 2 · Select Subscription Duration
                </p>
                <span className="text-[12px] font-semibold text-[#526582]">
                  Savings calculated vs. {formatInrAmount(BASE_MONTHLY_RATE_INR)}/mo
                  (3-month rate)
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label="Subscription duration"
                className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5"
              >
                {SUBSCRIPTION_DURATIONS.map((option) => {
                  const active = option.duration === selectedDuration.duration;
                  const localized = getLocalizedDurationPricing(
                    option,
                    region,
                    rates
                  );
                  const isBestValue = Boolean(option.bestValue);

                  return (
                    <motion.button
                      key={option.duration}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.16 }}
                      onClick={() => onDurationChange(option.duration)}
                      className={`group relative flex cursor-pointer flex-col rounded-2xl border p-5 text-left transition-all duration-200 sm:p-6 ${
                        active
                          ? isBestValue
                            ? "border-[#1565D8] bg-gradient-to-br from-[#0A2453] via-[#0D2E6B] to-[#1565D8] text-white shadow-[0_20px_40px_-18px_rgba(10,36,83,0.55)] ring-4 ring-[#1565D8]/20"
                            : "border-[#1565D8] bg-gradient-to-br from-[#EEF5FF] via-[#F7FBFF] to-white text-[#0A2453] shadow-[0_16px_34px_-18px_rgba(21,101,216,0.5)] ring-2 ring-[#1565D8]/25"
                          : isBestValue
                            ? "border-[#9DC2F5] bg-gradient-to-br from-[#F4F9FF] to-white text-[#0A2453] shadow-[0_10px_24px_-18px_rgba(21,101,216,0.3)] hover:border-[#1565D8]"
                            : "border-[#DCE8F8] bg-white text-[#0A2453] hover:border-[#A8C9F6] hover:bg-[#F9FCFF]"
                      }`}
                    >
                      {option.badge && (
                        <span
                          className={`absolute -top-3 right-4 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.04em] shadow-md ${
                            active && isBestValue
                              ? "bg-[#13A65E] text-white"
                              : isBestValue
                                ? "bg-[#13A65E] text-white"
                                : "bg-[#1565D8] text-white"
                          }`}
                        >
                          <Sparkles size={11} />
                          {option.badge}
                        </span>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[18px] font-extrabold ${
                              active && isBestValue ? "text-white" : "text-[#0A2453]"
                            }`}
                          >
                            {option.label}
                          </span>
                          {active && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.05em] ${
                                isBestValue
                                  ? "bg-white/20 text-sky-100"
                                  : "bg-[#1565D8]/12 text-[#1565D8]"
                              }`}
                            >
                              Selected
                            </span>
                          )}
                        </div>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            active
                              ? isBestValue
                                ? "border-white bg-white text-[#0A2453]"
                                : "border-[#1565D8] bg-[#1565D8] text-white"
                              : "border-[#C2D6EF] bg-white text-transparent group-hover:border-[#8AB4EC]"
                          }`}
                        >
                          <Check size={13} strokeWidth={3} />
                        </span>
                      </div>

                      <p
                        className={`mt-1 text-[12.5px] font-medium ${
                          active && isBestValue ? "text-sky-100/85" : "text-[#526582]"
                        }`}
                      >
                        {option.sublabel}
                      </p>

                      <div
                        className={`mt-5 border-t pt-4 ${
                          active && isBestValue ? "border-white/20" : "border-[#E6EFFA]"
                        }`}
                      >
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={`${region.currency}-${option.duration}-${ratesLoading ? "loading" : "ready"}-${localized.isConverted}`}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.16 }}
                          >
                            {!region.isBaseCurrency &&
                            ratesLoading &&
                            !localized.isConverted ? (
                              <div className="space-y-2 py-1">
                                <div className="h-7 w-28 animate-pulse rounded-lg bg-[#DCE8F8]" />
                                <div className="h-4 w-24 animate-pulse rounded-md bg-[#E8F1FC]" />
                              </div>
                            ) : (
                              <>
                                {/* Total subscription amount */}
                                <div className="flex flex-wrap items-baseline gap-1.5">
                                  <span
                                    className={`text-[1.75rem] font-extrabold leading-none tracking-[-0.025em] tabular-nums sm:text-[1.85rem] ${
                                      active && isBestValue
                                        ? "text-white"
                                        : "text-[#0A2453]"
                                    }`}
                                  >
                                    {localized.isConverted ? "≈ " : ""}
                                    {localized.totalDisplay}
                                  </span>
                                  <span
                                    className={`text-[12px] font-semibold ${
                                      active && isBestValue
                                        ? "text-sky-100/80"
                                        : "text-[#526582]"
                                    }`}
                                  >
                                    {option.periodSuffix}
                                  </span>
                                </div>

                                {/* Monthly equivalent */}
                                <p
                                  className={`mt-2 text-[13.5px] font-bold tabular-nums ${
                                    active && isBestValue
                                      ? "text-sky-100"
                                      : "text-[#1565D8]"
                                  }`}
                                >
                                  {localized.isConverted ? "≈ " : ""}
                                  {localized.monthlyDisplay} / month
                                </p>

                                {localized.isConverted && (
                                  <p
                                    className={`mt-1 text-[11px] font-medium tabular-nums ${
                                      active && isBestValue
                                        ? "text-sky-100/75"
                                        : "text-[#637896]"
                                    }`}
                                  >
                                    Official INR: {formatInrAmount(localized.baseInrTotal)}
                                  </p>
                                )}

                                {/* Total Savings */}
                                <div className="mt-3.5">
                                  {localized.baseInrSavings > 0 ? (
                                    <span
                                      className={`inline-flex items-center rounded-full px-3 py-1 text-[11.5px] font-extrabold tabular-nums ${
                                        active && isBestValue
                                          ? "bg-[#C6F1D6] text-[#0F5F35]"
                                          : "bg-[#E6F9EE] text-[#0F5F35]"
                                      }`}
                                    >
                                      Save {localized.isConverted ? "≈ " : ""}
                                      {localized.savingsDisplay}
                                    </span>
                                  ) : (
                                    <span
                                      className={`inline-flex items-center rounded-full px-3 py-1 text-[11.5px] font-bold tabular-nums ${
                                        active && isBestValue
                                          ? "bg-white/15 text-sky-100"
                                          : "bg-[#F1F6FD] text-[#526582]"
                                      }`}
                                    >
                                      Save {localized.savingsDisplay} · Base Rate
                                    </span>
                                  )}
                                </div>
                              </>
                            )}
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Exchange rate status / error / transparency note */}
            <div className="mt-6 space-y-2.5 border-t border-[#E7F0FA] pt-4">
              {showRateWarning && (
                <div
                  role="alert"
                  className="flex flex-col gap-2.5 rounded-2xl border border-[#F4DEB3] bg-[#FEF8EB] px-4 py-3 text-[12.5px] text-[#7D4A05] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle size={16} className="mt-0.5 shrink-0 text-[#B46B09]" />
                    <p>
                      <strong>
                        Live {region.currency} exchange rate is unavailable right now.
                      </strong>{" "}
                      {ratesError ? `${ratesError} ` : ""}Retaining exact INR pricing
                      below — no estimated or hardcoded rates are used.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onRetryRates}
                    disabled={ratesLoading}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#7D4A05] ring-1 ring-[#E9C988] hover:bg-[#FFFDF7] disabled:opacity-60"
                  >
                    <RefreshCw
                      size={12.5}
                      className={ratesLoading ? "animate-spin" : ""}
                    />
                    Retry Live Rates
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-2 text-[12px] leading-[1.5] text-[#526582] sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2">
                  <Info size={14} className="mt-0.5 shrink-0 text-[#1565D8]" />
                  <span>
                    {region.isBaseCurrency ? (
                      <>
                        Official INR base pricing:{" "}
                        <strong className="text-[#0A2453] tabular-nums">
                          {formatInrAmount(summary.baseInrMonthly)} ×{" "}
                          {selectedDuration.duration} ={" "}
                          {formatInrAmount(summary.baseInrTotal)}
                        </strong>{" "}
                        ({selectedDuration.label} base plan for up to 5 users). Applicable
                        GST is confirmed at checkout.
                      </>
                    ) : summary.isConverted ? (
                      <>
                        Live conversion from base INR (
                        <strong className="text-[#0A2453] tabular-nums">
                          {formatInrAmount(summary.baseInrTotal)}
                        </strong>
                        ) at{" "}
                        <span className="tabular-nums font-semibold text-[#0A2453]">
                          1 INR = {summary.rateUsed?.toFixed(4)} {region.currency}
                        </span>
                        . USD/GBP/AED figures are converted equivalents of INR pricing.
                      </>
                    ) : (
                      <>
                        INR is the official base currency. Applicable GST is confirmed at
                        checkout.
                      </>
                    )}
                  </span>
                </p>

                {!region.isBaseCurrency && formattedUpdatedAt && !showRateWarning && (
                  <button
                    type="button"
                    onClick={onRetryRates}
                    disabled={ratesLoading}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-[11.5px] font-semibold text-[#1565D8] hover:underline disabled:opacity-60"
                    title={ratesProvider ? `Source: ${ratesProvider}` : "Refresh live rates"}
                  >
                    <RefreshCw
                      size={12}
                      className={ratesLoading ? "animate-spin" : ""}
                    />
                    Live rates ({formattedUpdatedAt})
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
