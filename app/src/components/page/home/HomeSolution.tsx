"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const SOLUTION_MODES = [
  {
    id: "connect",
    label: "Connect",
    headline: "Link every company, branch, and distributor on one network",
    summary:
      "Replace scattered spreadsheets and branch-level databases with a single live cloud backbone synchronized around the clock.",
    bullets: [
      "Separate ledgers per company with unified owner visibility",
      "Real-time stock visibility across warehouses and counters",
      "Verified stockist and dealer discovery within your area",
    ],
    statLabel: "Connected Entities",
    statValue: "Multi-Company",
  },
  {
    id: "automate",
    label: "Automate",
    headline: "Turn repetitive billing, GST, and expiry tasks into fast workflows",
    summary:
      "Designed for real counter speed so pharmacists invoice accurately, track batches automatically, and stay audit-ready.",
    bullets: [
      "One-click GST retail POS and bulk wholesale invoicing",
      "Automated low-stock and near-expiry alert thresholds",
      "Role-based permissions protecting pricing and records",
    ],
    statLabel: "Billing Readiness",
    statValue: "GST-Ready",
  },
  {
    id: "discover",
    label: "Discover",
    headline: "Instant medicine intelligence built right into your billing flow",
    summary:
      "Look up exact compositions, dosage details, equivalent alternatives, and active stockist availability without leaving the screen.",
    bullets: [
      "86K+ indexed medicines with salt composition data",
      "Equivalent substitute suggestions when a brand is out of stock",
      "Actionable sales, margin, and expiry reports on demand",
    ],
    statLabel: "Indexed Catalog",
    statValue: "86K+ SKUs",
  },
] as const;

export default function HomeSolution() {
  const [activeMode, setActiveMode] = useState<(typeof SOLUTION_MODES)[number]["id"]>("connect");
  const current = SOLUTION_MODES.find((m) => m.id === activeMode) ?? SOLUTION_MODES[0];

  return (
    <section className="relative overflow-x-clip bg-[#071E46] py-16 text-white sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_80%_20%,rgba(28,115,232,0.28),transparent_70%),radial-gradient(50%_40%_at_15%_85%,rgba(19,166,94,0.14),transparent_70%)]"
      />
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div>
            <span className="inline-flex items-center rounded-full bg-white/12 px-3.5 py-1 text-[12.5px] font-bold text-[#93C5FD] ring-1 ring-white/15">
              Smart Pharma Network Solution
            </span>
            <h2 className="mt-4 text-[1.85rem] font-extrabold leading-[1.15] tracking-[-0.025em] sm:text-[2.35rem]">
              One Intelligent Platform Built Specifically for Pharma
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.6] text-sky-100/80">
              Switch between our three core pillars to see how Smart Pharma Network replaces guesswork with connected operations.
            </p>

            <div className="mt-7 flex flex-wrap gap-2.5" role="tablist" aria-label="Solution pillars">
              {SOLUTION_MODES.map((mode) => {
                const selected = mode.id === activeMode;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveMode(mode.id)}
                    className={`rounded-full px-5 py-2.5 text-[14px] font-bold transition-all cursor-pointer ${
                      selected
                        ? "bg-white text-[#0A2453] shadow-[0_8px_20px_-8px_rgba(255,255,255,0.45)]"
                        : "bg-white/10 text-sky-100 ring-1 ring-white/15 hover:bg-white/18"
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-8">
              <Link
                href="/features"
                className="group inline-flex items-center gap-2 text-[14.5px] font-bold text-[#93C5FD] transition hover:text-white"
              >
                Explore all platform features
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="rounded-3xl border border-white/15 bg-white/8 p-7 backdrop-blur-md sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.06em] text-sky-200/75">
                    {current.statLabel}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-white">
                    {current.statValue}
                  </p>
                </div>
                <span className="inline-flex items-center rounded-full bg-[#13A65E]/25 px-3.5 py-1 text-xs font-bold text-[#7AE8AC]">
                  Unified Workspace
                </span>
              </div>

              <h3 className="mt-6 text-[1.35rem] font-extrabold leading-snug text-white">
                {current.headline}
              </h3>
              <p className="mt-2.5 text-[14.5px] leading-[1.6] text-sky-100/80">
                {current.summary}
              </p>

              <ul className="mt-6 space-y-3">
                {current.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-[14px] text-sky-50/95">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#6EE7B7]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
