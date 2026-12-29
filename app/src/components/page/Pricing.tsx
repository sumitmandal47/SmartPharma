"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Check,
  ShieldCheck,
  Sparkles,
  Store,
  Zap,
  type LucideIcon,
} from "lucide-react";

type BillingCycle = "monthly" | "yearly";

interface PricingPlan {
  id: "starter" | "growth" | "enterprise";
  name: string;
  tagline: string;
  icon: LucideIcon;
  monthlyPrice: string | null;
  yearlyPrice: string | null;
  yearlyTotalNote?: string;
  badge?: string;
  highlighted?: boolean;
  ctaLabel: string;
  ctaHref: string;
  features: readonly string[];
  includesPrefix?: string;
}

const PLANS: readonly PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For single medical stores digitizing billing and inventory.",
    icon: Store,
    monthlyPrice: "₹999",
    yearlyPrice: "₹799",
    yearlyTotalNote: "Billed ₹9,588/year",
    ctaLabel: "Start Free Trial",
    ctaHref: "/login",
    features: [
      "1 Company & 1 Branch",
      "Fast Retail POS Billing & GST Invoices",
      "Smart Medicine Search & Formula Info",
      "Alternative Medicine Finder",
      "Expiry & Low-Stock Alerts",
      "Basic Sales & Inventory Reports",
      "Email & Chat Support",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "For growing pharmacy chains & wholesale distributors.",
    icon: Zap,
    monthlyPrice: "₹2,499",
    yearlyPrice: "₹1,999",
    yearlyTotalNote: "Billed ₹23,988/year",
    badge: "Most Popular",
    highlighted: true,
    ctaLabel: "Start 14-Day Free Trial",
    ctaHref: "/login",
    includesPrefix: "Everything in Starter, plus:",
    features: [
      "Up to 3 Companies & 5 Branches",
      "Retail & Wholesale Sales Management",
      "Distributor Ledger & Bulk Order Tracking",
      "Nearby Stockist & Dealer Network Access",
      "Business Analytics & Profit Insights",
      "Role-Based Staff Access Controls",
      "Priority Phone & WhatsApp Support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "For multi-branch pharma networks & large stockists.",
    icon: Building2,
    monthlyPrice: null,
    yearlyPrice: null,
    ctaLabel: "Contact Sales",
    ctaHref: "/#footer",
    includesPrefix: "Everything in Growth, plus:",
    features: [
      "Unlimited Companies & Branches",
      "Complete Data Isolation & Multi-Warehouse ERP",
      "Custom Reports & Executive Dashboards",
      "API & Accounting Software Integration",
      "Dedicated Onboarding & Migration Team",
      "99.9% Uptime SLA & 24/7 Support",
    ],
  },
];

const TRUST_HIGHLIGHTS = [
  "14-day free trial",
  "No credit card required",
  "GST invoice included",
  "Cancel anytime",
] as const;

export default function Pricing() {
  const [billing, setBilling] = useState<BillingCycle>("yearly");
  const isYearly = billing === "yearly";

  return (
    <section
      id="pricing"
      className="relative scroll-mt-[76px] overflow-x-clip bg-gradient-to-b from-[#F8FBFF] via-white to-white py-16 sm:py-20 lg:py-24"
    >
      {/* Subtle decorative radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -z-0 h-[360px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(21,101,216,0.08)_0%,rgba(21,101,216,0)_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mx-auto max-w-[680px] text-center"
        >
          <p className="section-rule text-[14px] font-bold tracking-[0.01em] text-[#0A2453]">
            Simple, Transparent Pricing
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.25rem]">
            Plans Built for Every Pharma Business
          </h2>
          <p className="mt-3 text-[15px] font-medium leading-[1.55] text-[#455A79]">
            Start with a 14-day free trial and scale seamlessly from a single
            medical store to a multi-branch distribution network.
          </p>

          {/* Monthly / Yearly Toggle */}
          <div className="mt-7 flex items-center justify-center">
            <div
              role="group"
              aria-label="Billing cycle"
              className="inline-flex items-center rounded-full border border-[#D4E4F8] bg-[#EEF5FF] p-1 shadow-[0_4px_14px_-8px_rgba(10,36,83,0.16)]"
            >
              <button
                type="button"
                aria-pressed={!isYearly}
                onClick={() => setBilling("monthly")}
                className={`relative rounded-full px-5 py-2 text-[13.5px] font-bold transition-colors cursor-pointer ${
                  !isYearly
                    ? "text-white"
                    : "text-[#1E3354] hover:text-[#1565D8]"
                }`}
              >
                {!isYearly && (
                  <motion.span
                    layoutId="pricing-billing-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#1565D8] shadow-[0_6px_14px_-6px_rgba(21,101,216,0.6)]"
                  />
                )}
                <span className="relative z-10">Monthly</span>
              </button>

              <button
                type="button"
                aria-pressed={isYearly}
                onClick={() => setBilling("yearly")}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[13.5px] font-bold transition-colors cursor-pointer ${
                  isYearly
                    ? "text-white"
                    : "text-[#1E3354] hover:text-[#1565D8]"
                }`}
              >
                {isYearly && (
                  <motion.span
                    layoutId="pricing-billing-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#1565D8] shadow-[0_6px_14px_-6px_rgba(21,101,216,0.6)]"
                  />
                )}
                <span className="relative z-10">Yearly</span>
                <span
                  className={`relative z-10 rounded-full px-2 py-0.5 text-[11px] font-extrabold leading-none ${
                    isYearly
                      ? "bg-[#C6F1D6] text-[#0F5F35]"
                      : "bg-[#13A65E]/12 text-[#0F5F35]"
                  }`}
                >
                  Save 20%
                </span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch lg:gap-7">
          {PLANS.map((plan, index) => {
            const Icon = plan.icon;
            const displayedPrice = isYearly
              ? plan.yearlyPrice
              : plan.monthlyPrice;

            return (
              <motion.article
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.42,
                  delay: index * 0.07,
                  ease: "easeOut",
                }}
                className={`relative flex flex-col rounded-3xl border p-6 transition-all duration-300 sm:p-7 ${
                  plan.highlighted
                    ? "border-[#1565D8] bg-gradient-to-b from-[#0A2453] via-[#08214D] to-[#061A3D] text-white shadow-[0_24px_56px_-22px_rgba(6,26,61,0.58)] ring-1 ring-[#1565D8]/40 lg:-my-3 lg:py-9"
                    : "border-[#DCE8F8] bg-white text-[#0A2453] shadow-[0_10px_30px_-18px_rgba(10,36,83,0.16)] hover:-translate-y-1 hover:border-[#A6C9F7] hover:shadow-[0_18px_40px_-18px_rgba(21,101,216,0.22)]"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#13A65E] px-3.5 py-1 text-[11.5px] font-extrabold tracking-[0.02em] text-white shadow-[0_8px_18px_-6px_rgba(19,166,94,0.65)]">
                    <Sparkles size={12} strokeWidth={2.5} />
                    {plan.badge}
                  </span>
                )}

                {/* Plan Header */}
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      plan.highlighted
                        ? "bg-white/12 text-[#8FC2FF] ring-1 ring-white/15"
                        : "bg-[#EEF5FF] text-[#1565D8] ring-1 ring-[#DCE8F8]"
                    }`}
                  >
                    <Icon size={22} strokeWidth={2.1} />
                  </span>
                  <div>
                    <h3
                      className={`text-[19px] font-extrabold leading-tight ${
                        plan.highlighted ? "text-white" : "text-[#0A2453]"
                      }`}
                    >
                      {plan.name}
                    </h3>
                  </div>
                </div>

                <p
                  className={`mt-3 text-[13.5px] leading-[1.5] ${
                    plan.highlighted ? "text-sky-100/80" : "text-[#455A79]"
                  }`}
                >
                  {plan.tagline}
                </p>

                {/* Price */}
                <div
                  className={`mt-6 border-b pb-6 ${
                    plan.highlighted ? "border-white/15" : "border-[#E6EFFA]"
                  }`}
                >
                  {displayedPrice ? (
                    <>
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className={`text-[2.35rem] font-extrabold leading-none tracking-[-0.03em] tabular-nums ${
                            plan.highlighted ? "text-white" : "text-[#0A2453]"
                          }`}
                        >
                          {displayedPrice}
                        </span>
                        <span
                          className={`text-[14px] font-semibold ${
                            plan.highlighted
                              ? "text-sky-100/75"
                              : "text-[#526582]"
                          }`}
                        >
                          / month
                        </span>
                      </div>
                      <p
                        className={`mt-2 min-h-[18px] text-[12.5px] font-medium ${
                          plan.highlighted
                            ? "text-[#9FE8BE]"
                            : "text-[#526582]"
                        }`}
                      >
                        {isYearly ? plan.yearlyTotalNote : "Billed monthly"}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex items-baseline">
                        <span className="text-[2.35rem] font-extrabold leading-none tracking-[-0.03em] text-[#0A2453]">
                          Custom
                        </span>
                      </div>
                      <p className="mt-2 min-h-[18px] text-[12.5px] font-medium text-[#526582]">
                        Tailored to your branches &amp; volume
                      </p>
                    </>
                  )}
                </div>

                {/* Feature List */}
                <div className="mt-6 flex-1">
                  {plan.includesPrefix && (
                    <p
                      className={`mb-3 text-[12.5px] font-bold uppercase tracking-[0.04em] ${
                        plan.highlighted ? "text-sky-200/90" : "text-[#1565D8]"
                      }`}
                    >
                      {plan.includesPrefix}
                    </p>
                  )}
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            plan.highlighted
                              ? "bg-[#13A65E]/25 text-[#7AE8AC]"
                              : "bg-[#E7F1FD] text-[#1565D8]"
                          }`}
                        >
                          <Check size={12.5} strokeWidth={3} />
                        </span>
                        <span
                          className={`text-[14px] leading-[1.45] ${
                            plan.highlighted
                              ? "text-sky-50/95"
                              : "text-[#334A6B]"
                          }`}
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA Button */}
                <Link
                  href={plan.ctaHref}
                  className={`group mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[14.5px] font-extrabold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1565D8] focus-visible:ring-offset-2 ${
                    plan.highlighted
                      ? "bg-white text-[#0A2453] shadow-[0_12px_26px_-10px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 hover:bg-[#EFF6FF]"
                      : "border border-[#CFE2FA] bg-[#EEF5FF] text-[#0A2453] hover:-translate-y-0.5 hover:border-[#1565D8] hover:bg-[#1565D8] hover:text-white"
                  }`}
                >
                  {plan.ctaLabel}
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </motion.article>
            );
          })}
        </div>

        {/* Bottom Trust Strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.4, delay: 0.15, ease: "easeOut" }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-[13.5px] font-semibold text-[#455A79]"
        >
          {TRUST_HIGHLIGHTS.map((item) => (
            <span key={item} className="inline-flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-[#13A65E]" />
              {item}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
