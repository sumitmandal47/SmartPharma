"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Network,
  Pill,
  ShieldCheck,
  Target,
  type LucideIcon,
} from "lucide-react";

interface StoryPoint {
  title: string;
  description: string;
  icon: LucideIcon;
}

interface CorePillar {
  title: string;
  description: string;
  icon: LucideIcon;
}

const STORY_POINTS: readonly StoryPoint[] = [
  {
    title: "Unified Multi-Branch Operations",
    description:
      "Connect retail counters, wholesale orders, and multiple companies inside a single synchronized workspace.",
    icon: Building2,
  },
  {
    title: "Real-Time Medicine Intelligence",
    description:
      "Look up exact salt formulas, discover trusted alternatives, and locate nearby stockists in seconds.",
    icon: Pill,
  },
  {
    title: "Built for Everyday Pharma Workflows",
    description:
      "Simplify GST invoicing, batch and expiry tracking, and distributor ledgers without steep learning curves.",
    icon: CheckCircle2,
  },
];

const PLATFORM_HIGHLIGHTS = [
  { value: "86K+", label: "Medicines & Formulas Indexed" },
  { value: "99.9%", label: "Cloud Uptime SLA" },
  { value: "24/7", label: "Multi-Branch Cloud Access" },
  { value: "100%", label: "GST-Ready Billing" },
] as const;

const CORE_PILLARS: readonly CorePillar[] = [
  {
    title: "Our Mission",
    description:
      "Give every pharmacy and distributor modern cloud software that replaces disconnected spreadsheets and guesswork.",
    icon: Target,
  },
  {
    title: "Trusted Reliability",
    description:
      "Secure data separation across companies and branches keeps your inventory, pricing, and ledgers protected around the clock.",
    icon: ShieldCheck,
  },
  {
    title: "Connected Network",
    description:
      "Bridge manufacturers, stockists, wholesalers, and retailers so essential medicines move faster from shelf to patient.",
    icon: Network,
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative scroll-mt-[76px] overflow-x-clip bg-gradient-to-b from-white via-[#F8FBFF] to-white py-16 sm:py-20 lg:py-24"
    >
      {/* Subtle decorative radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-1/2 h-[340px] w-[720px] translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(21,101,216,0.07)_0%,rgba(21,101,216,0)_70%)]"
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
            About Us
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.25rem]">
            Built to Connect Every Corner of Pharma
          </h2>
          <p className="mt-3 text-[15px] font-medium leading-[1.6] text-[#455A79]">
            Smart Pharma Network, crafted by Infozy SMS, brings retail
            pharmacies, wholesale distributors, and medicine intelligence
            together on one reliable cloud platform.
          </p>
        </motion.div>

        {/* Main 2-Column Content */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-12">
          {/* Left Story & Points */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.48, ease: "easeOut" }}
          >
            <span className="inline-flex items-center rounded-full bg-[#C4F1D4] px-3.5 py-1 text-[12.5px] font-bold text-[#0E5B33]">
              Crafted for Modern Pharma Teams
            </span>

            <h3 className="mt-4 text-[1.45rem] font-extrabold leading-[1.24] tracking-[-0.02em] text-[#0A2453] sm:text-[1.7rem]">
              One software backbone from a single medical store to a nationwide
              network
            </h3>

            <p className="mt-3.5 text-[15px] leading-[1.65] text-[#455A79]">
              Managing stock, billing, alternatives, and supplier availability
              across disconnected tools slows down growth and costs sales. We
              built Smart Pharma Network so business owners and pharmacists can
              run daily operations, verify formulas, and locate stockists from
              one intuitive dashboard.
            </p>

            <div className="mt-6 space-y-3.5">
              {STORY_POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <div
                    key={point.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#E1ECFA] bg-white p-4 shadow-[0_8px_24px_-18px_rgba(10,36,83,0.16)] transition-all duration-200 hover:border-[#A6C9F7]"
                  >
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8] ring-1 ring-[#DCE8F8]">
                      <Icon size={20} strokeWidth={2.1} />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[15px] font-extrabold text-[#0A2453]">
                        {point.title}
                      </h4>
                      <p className="mt-1 text-[13.5px] leading-[1.5] text-[#455A79]">
                        {point.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/#features"
                className="group inline-flex items-center gap-2 rounded-full bg-[#1565D8] px-6 py-3 text-[14.5px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(21,101,216,0.65)] transition-all hover:-translate-y-0.5 hover:bg-[#0E56C9]"
              >
                Explore Features
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[#CFE2FA] bg-white px-6 py-3 text-[14.5px] font-bold text-[#0A2453] transition-all hover:border-[#1565D8] hover:bg-[#EEF5FF] hover:text-[#1565D8]"
              >
                Talk to Our Team
              </Link>
            </div>
          </motion.div>

          {/* Right Highlight Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            className="relative overflow-hidden rounded-3xl border border-[#1565D8]/40 bg-gradient-to-br from-[#0A2453] via-[#0B2D69] to-[#12499E] p-7 text-white shadow-[0_24px_56px_-24px_rgba(6,26,61,0.62)] sm:p-8"
          >
            {/* Soft inner glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#38BDF8]/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[#1565D8]/35 blur-3xl"
            />

            <div className="relative z-10">
              <span className="inline-flex items-center rounded-full bg-white/15 px-3.5 py-1 text-[12px] font-bold tracking-[0.02em] text-sky-100 ring-1 ring-white/15">
                Powered by Infozy SMS
              </span>

              <h3 className="mt-4 text-[1.5rem] font-extrabold leading-[1.2] tracking-[-0.02em] sm:text-[1.75rem]">
                One Network. Complete Visibility.
              </h3>

              <p className="mt-2.5 text-[14px] leading-[1.55] text-sky-100/80">
                Designed around real pharmacy speed and accuracy — so your team
                spends less time searching and more time serving patients.
              </p>

              {/* Metrics Grid */}
              <div className="mt-7 grid grid-cols-2 gap-3.5 sm:gap-4">
                {PLATFORM_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/12 backdrop-blur-sm"
                  >
                    <p className="text-[1.65rem] font-extrabold leading-none tracking-[-0.03em] text-white tabular-nums sm:text-[1.95rem]">
                      {item.value}
                    </p>
                    <p className="mt-2 text-[12.5px] font-medium leading-snug text-sky-100/85">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Vision Quote Footer */}
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/12 bg-white/8 p-4">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#13A65E]/25 text-[#7AE8AC]">
                  <ShieldCheck size={17} strokeWidth={2.3} />
                </span>
                <p className="text-[13px] font-medium leading-[1.5] text-sky-50/90">
                  &ldquo;Smarter Medicine. Stronger Business.&rdquo; — built to
                  help independent stores and growing distributors scale with
                  confidence.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom 3-Column Pillars */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:mt-12 lg:gap-5">
          {CORE_PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <motion.article
                key={pillar.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.06,
                  ease: "easeOut",
                }}
                className="rounded-2xl border border-[#DCE8F8] bg-white p-5 shadow-[0_10px_28px_-20px_rgba(10,36,83,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A6C9F7]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8] ring-1 ring-[#DCE8F8]">
                    <Icon size={20} strokeWidth={2.15} />
                  </span>
                  <h3 className="text-[15.5px] font-extrabold text-[#0A2453]">
                    {pillar.title}
                  </h3>
                </div>
                <p className="mt-3 text-[13.5px] leading-[1.55] text-[#455A79]">
                  {pillar.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
