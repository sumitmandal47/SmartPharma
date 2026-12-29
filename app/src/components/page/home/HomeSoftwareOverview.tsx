"use client";

import { motion } from "framer-motion";
import { ArrowRight, BarChart3, Package, Pill, ShoppingCart, Store, Truck } from "lucide-react";

export default function HomeSoftwareOverview() {
  return (
    <section className="bg-gradient-to-b from-[#F4F9FF] to-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="section-rule text-[14px] font-bold text-[#0A2453]">
            Software Overview
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.25rem]">
            A Clear Command Center for Daily Pharma Operations
          </h2>
          <p className="mt-3 text-[15px] leading-[1.6] text-[#455A79]">
            Monitor sales velocity, expiry exposure, branch status, and pending purchase orders from a single clean browser dashboard.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5 }}
          className="mt-10 overflow-hidden rounded-3xl border border-[#CFE2FA] bg-white shadow-[0_28px_64px_-28px_rgba(10,36,83,0.28)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3EEFB] bg-[#F5F9FF] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#FF6B6B]/80" />
              <span className="h-3 w-3 rounded-full bg-[#FFD166]/80" />
              <span className="h-3 w-3 rounded-full bg-[#06D6A0]/80" />
              <span className="ml-3 rounded-lg bg-white px-3 py-1 text-xs font-semibold text-[#526582] ring-1 ring-[#DCE8F8]">
                Smart Pharma Cloud Workspace · Preview
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D1FAE5] px-3 py-1 text-[11px] font-bold text-[#0E5B33]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#13A65E]" />
              Live Sync Ready
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-[220px_1fr]">
            <aside className="hidden rounded-2xl bg-[#0A2453] p-4 text-sky-100 lg:flex lg:flex-col lg:gap-1.5">
              {[
                { name: "Overview", icon: BarChart3, active: true },
                { name: "Retail POS", icon: ShoppingCart, active: false },
                { name: "Wholesale Orders", icon: Truck, active: false },
                { name: "Inventory & Batches", icon: Package, active: false },
                { name: "Medicine Search", icon: Pill, active: false },
                { name: "Branches", icon: Store, active: false },
              ].map((nav) => {
                const Icon = nav.icon;
                return (
                  <div
                    key={nav.name}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-semibold ${
                      nav.active ? "bg-[#1565D8] text-white" : "text-sky-100/75"
                    }`}
                  >
                    <Icon size={16} />
                    {nav.name}
                  </div>
                );
              })}
            </aside>

            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                {[
                  { label: "Active Branches", value: "08", note: "All synced" },
                  { label: "Indexed Medicines", value: "86K+", note: "With salts" },
                  { label: "Low-Stock Alerts", value: "14", note: "Needs PO" },
                  { label: "Near Expiry (60d)", value: "06", note: "Actionable" },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-2xl border border-[#E1ECFA] bg-[#F8FBFF] p-4">
                    <p className="text-[11.5px] font-semibold text-[#526582]">{kpi.label}</p>
                    <p className="mt-1.5 text-[1.6rem] font-extrabold leading-none text-[#0A2453] tabular-nums">
                      {kpi.value}
                    </p>
                    <p className="mt-1.5 text-[11px] font-bold text-[#1565D8]">{kpi.note}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.25fr_0.75fr]">
                <div className="rounded-2xl border border-[#E1ECFA] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[14px] font-extrabold text-[#0A2453]">
                      Weekly Retail vs Wholesale Volume
                    </h3>
                    <span className="text-xs font-bold text-[#13A65E]">Illustrative Chart</span>
                  </div>
                  <div className="mt-5 flex h-32 items-end gap-3">
                    {[
                      { day: "Mon", r: 52, w: 68 },
                      { day: "Tue", r: 64, w: 58 },
                      { day: "Wed", r: 58, w: 80 },
                      { day: "Thu", r: 74, w: 72 },
                      { day: "Fri", r: 86, w: 92 },
                      { day: "Sat", r: 94, w: 64 },
                    ].map((bar) => (
                      <div key={bar.day} className="flex flex-1 flex-col items-center gap-2">
                        <div className="flex h-24 w-full items-end justify-center gap-1">
                          <span style={{ height: `${bar.r}%` }} className="w-2.5 rounded-t-md bg-[#1565D8] sm:w-3" />
                          <span style={{ height: `${bar.w}%` }} className="w-2.5 rounded-t-md bg-[#93C5FD] sm:w-3" />
                        </div>
                        <span className="text-[11px] font-semibold text-[#526582]">{bar.day}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E1ECFA] bg-[#F8FBFF] p-5">
                  <h3 className="text-[14px] font-extrabold text-[#0A2453]">Quick Actions</h3>
                  <div className="mt-3.5 space-y-2.5">
                    {[
                      "Generate GST Retail Invoice",
                      "Create Wholesale Dispatch Order",
                      "Check Salt-Equivalent Substitutes",
                      "Review Batch Expiry Report",
                    ].map((action) => (
                      <div
                        key={action}
                        className="flex items-center justify-between rounded-xl border border-[#DCE8F8] bg-white px-3.5 py-2.5 text-[12.5px] font-semibold text-[#1E3354]"
                      >
                        <span>{action}</span>
                        <ArrowRight size={13} className="text-[#1565D8]" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
