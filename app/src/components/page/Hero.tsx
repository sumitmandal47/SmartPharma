"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cloud,
  MapPin,
  Play,
  X,
} from "lucide-react";

const trustHighlights = [
  {
    icon: Building2,
    line1: "Multiple",
    line2: "Companies",
  },
  {
    icon: MapPin,
    line1: "Unlimited",
    line2: "Branches",
  },
  {
    icon: Cloud,
    line1: "24/7",
    line2: "Cloud Access",
  },
];

export default function Hero() {
  const [demoOpen, setDemoOpen] = useState(false);

  useEffect(() => {
    if (!demoOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDemoOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [demoOpen]);

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-br from-[#F4F9FF] via-[#FBFDFF] to-[#E8F3FF]"
    >
      {/* Background Pharmacist Visual */}
      <div className="pointer-events-none absolute inset-0">
        <div className="relative h-full w-full">
          <Image
            src="/images/hero-pharmacist.jpg"
            alt="Smiling pharmacist in modern pharmacy"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[78%_15%] md:object-[72%_12%] lg:object-right-top"
          />
          {/* Left fade overlay to keep text razor sharp like reference */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(247,251,255,0.98) 0%, rgba(247,251,255,0.95) 36%, rgba(242,248,255,0.72) 55%, rgba(242,248,255,0.08) 76%, rgba(242,248,255,0) 100%)",
            }}
          />
          {/* Mobile readability veil */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#F5FAFF]/75 via-[#F5FAFF]/45 to-[#F5FAFF]/90 md:hidden" />
          {/* Bottom soft white blend */}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent" />
        </div>
      </div>

      {/* Sweeping blue ribbon accent at bottom-right (matches screenshot) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 900 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute right-0 bottom-0 h-[110px] w-[62%] max-w-[760px] sm:h-[145px] lg:h-[175px]"
        preserveAspectRatio="none"
      >
        <path
          d="M900 12C775 112 520 158 0 180H900V12Z"
          fill="#DDEEFF"
          fillOpacity="0.88"
        />
        <path
          d="M900 44C770 130 570 164 250 180H900V44Z"
          fill="url(#hero-ribbon-grad)"
        />
        <defs>
          <linearGradient
            id="hero-ribbon-grad"
            x1="310"
            y1="175"
            x2="900"
            y2="55"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#1E74F2" />
            <stop offset="100%" stopColor="#0E56C9" />
          </linearGradient>
        </defs>
      </svg>

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex min-h-[540px] max-w-[1280px] items-center px-4 py-14 sm:px-6 md:min-h-[590px] md:py-20 lg:px-8">
        <div className="max-w-[600px]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <span className="inline-flex items-center rounded-full bg-[#C4F1D4] px-4 py-1.5 text-[13px] font-bold tracking-[-0.01em] text-[#0E5B33] shadow-[0_2px_10px_-4px_rgba(14,91,51,0.22)]">
              Complete Pharma Business Solution
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            className="mt-5 text-[2.35rem] font-extrabold leading-[1.09] tracking-[-0.03em] text-[#0A2453] sm:text-[3.1rem] lg:text-[3.65rem]"
          >
            Manage Your Entire{" "}
            <span className="block sm:inline">
              Pharma <span className="text-[#1565D8]">Business</span>
            </span>
            <span className="block text-[#1565D8]">From One Platform</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: "easeOut" }}
            className="mt-5 max-w-[500px] text-[16px] leading-[1.6] font-medium text-[#2A3F5F] sm:text-[18px]"
          >
            Retail, wholesale, medicine intelligence and pharma networking — all
            in one powerful software.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: "easeOut" }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              href="#cta"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1565D8] to-[#1D74ED] px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_12px_26px_-8px_rgba(21,101,216,0.58)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-8px_rgba(21,101,216,0.68)]"
            >
              Get Started Free
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>

            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#355A8F]/45 bg-white/85 px-6 py-3.5 text-[15px] font-bold text-[#0A2453] backdrop-blur-sm transition-all hover:border-[#1565D8] hover:bg-white hover:text-[#1565D8] cursor-pointer"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border-[1.75px] border-current">
                <Play size={10} className="ml-0.5 fill-current" />
              </span>
              Watch Demo
            </button>
          </motion.div>

          {/* Trust Row */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: "easeOut" }}
            className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4"
          >
            {trustHighlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.line2} className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/85 text-[#1565D8] shadow-[0_4px_14px_-6px_rgba(21,101,216,0.3)] ring-1 ring-[#DCE8F8]">
                    <Icon size={20} strokeWidth={2.1} />
                  </span>
                  <div className="leading-[1.2] text-[#0A2453]">
                    <p className="text-[13px] font-bold">{item.line1}</p>
                    <p className="text-[13px] font-semibold text-[#304769]">
                      {item.line2}
                    </p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Interactive Demo Preview Modal */}
      <AnimatePresence>
        {demoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071E46]/65 p-4 backdrop-blur-sm"
            onClick={() => setDemoOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-modal-title"
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[#DCE8F8] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#E7F0FA] px-6 py-4">
                <div>
                  <h3
                    id="demo-modal-title"
                    className="text-lg font-extrabold text-[#0A2453]"
                  >
                    Smart Pharma Network — Product Walkthrough
                  </h3>
                  <p className="text-xs font-medium text-[#526582]">
                    Interactive overview of multi-branch billing & medicine intelligence
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close demo preview"
                  onClick={() => setDemoOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F6FD] text-[#0A2453] transition hover:bg-[#E1EDFC] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6">
                <div className="grid gap-4 rounded-2xl bg-gradient-to-br from-[#0A2453] to-[#133C82] p-6 text-white sm:grid-cols-2">
                  <div className="flex flex-col justify-between">
                    <div>
                      <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-100">
                        Live Cloud Workspace
                      </span>
                      <h4 className="mt-3 text-xl font-bold leading-snug">
                        One unified dashboard for every branch
                      </h4>
                    </div>
                    <ul className="mt-5 space-y-2.5 text-sm text-sky-100/95">
                      {[
                        "Instant GST retail & wholesale billing",
                        "Salt-formula alternative suggestions",
                        "Real-time stockist locator network",
                      ].map((point) => (
                        <li key={point} className="flex items-center gap-2">
                          <CheckCircle2 size={16} className="shrink-0 text-[#6EE7B7]" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col justify-between gap-3 rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                    <div className="flex items-center justify-between text-xs text-sky-100/80">
                      <span>Daily Snapshot</span>
                      <span className="rounded-full bg-[#10B981]/25 px-2 py-0.5 font-semibold text-[#6EE7B7]">
                        ● Synced
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-lg bg-white/12 p-3">
                        <p className="text-[11px] text-sky-100/75">Branches</p>
                        <p className="mt-0.5 text-xl font-extrabold">24</p>
                      </div>
                      <div className="rounded-lg bg-white/12 p-3">
                        <p className="text-[11px] text-sky-100/75">SKUs Indexed</p>
                        <p className="mt-0.5 text-xl font-extrabold">86K+</p>
                      </div>
                    </div>
                    <div className="rounded-lg bg-white/12 p-3">
                      <div className="flex items-center justify-between text-[11px] text-sky-100/80">
                        <span>Today&apos;s Billing Volume</span>
                        <span className="font-bold text-[#6EE7B7]">+18.4%</span>
                      </div>
                      <div className="mt-2 flex h-10 items-end gap-1.5">
                        {[38, 52, 46, 68, 60, 82, 94].map((h, i) => (
                          <span
                            key={i}
                            style={{ height: `${h}%` }}
                            className="flex-1 rounded-sm bg-gradient-to-t from-[#38BDF8] to-[#93C5FD]"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setDemoOpen(false)}
                    className="rounded-full border border-[#DCE8F8] px-5 py-2.5 text-sm font-semibold text-[#304769] hover:bg-[#F5F9FF] cursor-pointer"
                  >
                    Close
                  </button>
                  <Link
                    href="#solutions"
                    onClick={() => setDemoOpen(false)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1565D8] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0E56C9]"
                  >
                    Try Medicine Search
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
