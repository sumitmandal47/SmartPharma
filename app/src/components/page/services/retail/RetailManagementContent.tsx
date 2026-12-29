import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BellRing,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  HeartHandshake,
  PackageCheck,
  Pill,
  Receipt,
  Repeat,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import ServiceBreadcrumbs from "../ServiceBreadcrumbs";
import MotionReveal from "../MotionReveal";
import RetailPosBilling from "./RetailPosBilling";

export default function RetailManagementContent() {
  return (
    <>
      {/* 1. Retail Management Hero (Bright Counter Theme) */}
      <section className="relative overflow-hidden border-b border-[#DCE8F8] bg-gradient-to-br from-[#F4F9FF] via-white to-[#ECFBF3] pb-16 pt-8 sm:pb-22 sm:pt-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-100px] top-[-60px] h-[360px] w-[360px] rounded-full bg-[#1565D8]/8 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[-100px] left-[20%] h-[280px] w-[280px] rounded-full bg-[#13A65E]/10 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <ServiceBreadcrumbs
            items={[
              { label: "Services", href: "/services" },
              { label: "Retail Management" },
            ]}
          />

          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#D9F6E6] px-4 py-1.5 text-[12.5px] font-bold text-[#0F5F35]">
                <ShoppingCart size={14} /> Retail Pharmacy Software
              </span>
              <h1 className="mt-5 text-[2.25rem] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#0A2453] sm:text-[3.1rem] lg:text-[3.4rem]">
                Faster Counters. Zero Expiry Surprises. Happier Patients.
              </h1>
              <p className="mt-4 max-w-[590px] text-[16px] leading-[1.68] text-[#455A79]">
                Built specifically for single and growing retail medical stores — run rapid GST POS billing, manage loose strips and Schedule H sales, send patient refill reminders, and stop near-expiry losses before they happen.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1565D8] px-7 py-3.5 text-[14.5px] font-bold text-white shadow-[0_12px_26px_-12px_rgba(21,101,216,0.6)] transition hover:bg-[#0E56C9]"
                >
                  Request Retail Demo <ArrowRight size={16} />
                </Link>
                <a
                  href="#smart-pos-billing"
                  className="inline-flex items-center gap-2 rounded-full border border-[#CFE2FA] bg-white px-6 py-3.5 text-[14.5px] font-bold text-[#0A2453] transition hover:border-[#1565D8] hover:text-[#1565D8]"
                >
                  Try Interactive POS
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-6 border-t border-[#DCE8F8] pt-6">
                {[
                  { value: "3x", label: "Faster Checkout Speed" },
                  { value: "90 Days", label: "Advance Expiry Alerts" },
                  { value: "100%", label: "GST & Batch Accuracy" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-[1.45rem] font-extrabold text-[#0A2453]">
                      {stat.value}
                    </p>
                    <p className="text-[12.5px] font-semibold text-[#526582]">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Counter Pulse Snapshot Card */}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 rounded-3xl border border-[#DCE8F8] bg-white p-6 shadow-[0_20px_48px_-26px_rgba(10,36,83,0.2)]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.07em] text-[#526582]">
                      Today&apos;s Counter Pulse
                    </p>
                    <p className="mt-1 text-[2rem] font-extrabold text-[#0A2453]">
                      ₹48,920
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D1FAE5] px-3 py-1 text-xs font-bold text-[#0E5B33]">
                    <TrendingUp size={13} /> +18.4%
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#EEF3FA] pt-4 text-center">
                  <div>
                    <p className="text-lg font-extrabold text-[#0A2453]">164</p>
                    <p className="text-[11px] font-semibold text-[#526582]">Bills Issued</p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-[#1565D8]">27s</p>
                    <p className="text-[11px] font-semibold text-[#526582]">Avg. Bill Time</p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-[#13A65E]">19</p>
                    <p className="text-[11px] font-semibold text-[#526582]">Refills Due</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <BellRing size={19} />
                </span>
                <p className="mt-3 text-[1.4rem] font-extrabold text-[#0A2453]">12 SKUs</p>
                <p className="text-[12.5px] font-semibold text-amber-800">
                  Low Stock Reorder Alert
                </p>
              </div>

              <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-700">
                  <CalendarClock size={19} />
                </span>
                <p className="mt-3 text-[1.4rem] font-extrabold text-[#0A2453]">05 Batches</p>
                <p className="text-[12.5px] font-semibold text-red-700">
                  Expiring Within 60 Days
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Smart POS Billing (Interactive Client Component) */}
      <RetailPosBilling />

      {/* 3. Medicine Sales Management */}
      <section className="border-y border-[#E3EEFB] bg-[#F8FBFF] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-[620px]">
              <p className="text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
                Medicine Sales Management
              </p>
              <h2 className="mt-2 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
                Every Prescription &amp; Strip Handled With Precision
              </h2>
            </div>
            <p className="max-w-[380px] text-[14.5px] leading-[1.6] text-[#455A79]">
              Sell full boxes, single strips, or loose tablets accurately with automatic inventory deduction and compliance logging.
            </p>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Pill,
                title: "Loose Tablet & Strip Sales",
                desc: "Sell 4 tablets out of a 15-tab strip with automatic fractional MRP, GST, and stock math.",
                tag: "Auto Conversion",
              },
              {
                icon: ClipboardList,
                title: "Schedule H & H1 Registers",
                desc: "Log prescribing doctor name, patient contact, and bill reference effortlessly for inspections.",
                tag: "Compliance",
              },
              {
                icon: Repeat,
                title: "Same-Salt Substitutes",
                desc: "When a requested brand is out of stock, view verified formula matches right on the sales screen.",
                tag: "Zero Lost Sales",
              },
              {
                icon: ShoppingBag,
                title: "Sales Returns & Exchanges",
                desc: "Process partial or full medicine returns directly against the original invoice and batch.",
                tag: "Audit Safe",
              },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <MotionReveal key={card.title} delay={i * 0.05}>
                  <div className="flex h-full flex-col rounded-2xl border border-[#DCE8F8] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#1565D8]/40 hover:shadow-[0_18px_36px_-22px_rgba(21,101,216,0.2)]">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8]">
                        <Icon size={21} />
                      </span>
                      <span className="rounded-full bg-[#F1F6FD] px-2.5 py-1 text-[11px] font-bold text-[#1565D8]">
                        {card.tag}
                      </span>
                    </div>
                    <h3 className="mt-5 text-[16.5px] font-extrabold text-[#0A2453]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.6] text-[#455A79]">
                      {card.desc}
                    </p>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Customer Management */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <MotionReveal>
              <div className="rounded-3xl border border-[#DCE8F8] bg-gradient-to-br from-[#F4F9FF] to-white p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-[#DCE8F8] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1565D8] text-sm font-extrabold text-white">
                      RK
                    </span>
                    <div>
                      <p className="text-[15.5px] font-extrabold text-[#0A2453]">
                        Rajesh Kulkarni
                      </p>
                      <p className="text-[12px] font-semibold text-[#526582]">
                        Regular Patient · Chronic Care Member
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#D1FAE5] px-3 py-1 text-[11px] font-bold text-[#0E5B33]">
                    Refill in 3 Days
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {[
                    { med: "Telma 40mg (30 Tabs)", last: "28 Nov 2026", cycle: "Monthly" },
                    { med: "Glycomet GP2 (15 Tabs)", last: "14 Dec 2026", cycle: "Bi-weekly" },
                    { med: "Ecosprin AV 75 (15 Tabs)", last: "02 Dec 2026", cycle: "Monthly" },
                  ].map((rx) => (
                    <div
                      key={rx.med}
                      className="flex items-center justify-between rounded-2xl border border-[#E3EEFB] bg-white px-4 py-3"
                    >
                      <div>
                        <p className="text-[13.5px] font-extrabold text-[#0A2453]">
                          {rx.med}
                        </p>
                        <p className="text-[11.5px] font-semibold text-[#526582]">
                          Last billed: {rx.last}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#EEF5FF] px-3 py-1 text-[11px] font-bold text-[#1565D8]">
                        {rx.cycle}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-[#0A2453] p-4 text-center text-white">
                  <div>
                    <p className="text-[15px] font-extrabold">₹0</p>
                    <p className="text-[11px] text-sky-200/80">Credit Due</p>
                  </div>
                  <div>
                    <p className="text-[15px] font-extrabold">420 pts</p>
                    <p className="text-[11px] text-sky-200/80">Loyalty Balance</p>
                  </div>
                  <div>
                    <p className="text-[15px] font-extrabold">18 Visits</p>
                    <p className="text-[11px] text-sky-200/80">This Year</p>
                  </div>
                </div>
              </div>
            </MotionReveal>

            <MotionReveal delay={0.08}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4F8EE] px-3.5 py-1 text-[12.5px] font-bold text-[#0F5F35]">
                <Users size={14} /> Customer Management
              </span>
              <h2 className="mt-4 text-[1.85rem] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
                Turn Walk-In Buyers Into Loyal Repeat Patients
              </h2>
              <p className="mt-3.5 text-[15px] leading-[1.68] text-[#455A79]">
                Keep every family&apos;s purchase history, chronic medication schedules, doctor details, and credit balances organized cleanly behind one mobile number lookup.
              </p>

              <ul className="mt-6 space-y-3.5">
                {[
                  {
                    icon: Clock,
                    title: "Automated Refill Reminders",
                    desc: "Reach patients before their monthly BP, diabetes, or cardiac course runs out.",
                  },
                  {
                    icon: Wallet,
                    title: "Clean Customer Khata / Credit",
                    desc: "Record trusted regular customer dues with instant balance statements.",
                  },
                  {
                    icon: HeartHandshake,
                    title: "Family Grouping & History",
                    desc: "View previous dosages and pack sizes instantly for senior citizens and caregivers.",
                  },
                  {
                    icon: UserCheck,
                    title: "Reward Points & Discounts",
                    desc: "Configure gentle loyalty slabs that keep neighborhood families returning.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8]">
                        <Icon size={17} />
                      </span>
                      <div>
                        <p className="text-[14.5px] font-extrabold text-[#0A2453]">
                          {item.title}
                        </p>
                        <p className="text-[13.5px] text-[#526582]">
                          {item.desc}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* 5. Stock Alerts + 6. Batch & Expiry Tracking */}
      <section className="border-y border-[#E3EEFB] bg-gradient-to-b from-[#F4F9FF] to-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Stock Alerts Console */}
            <MotionReveal className="flex flex-col rounded-3xl border border-[#DCE8F8] bg-white p-7 shadow-[0_18px_42px_-26px_rgba(10,36,83,0.18)]">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
                  <AlertTriangle size={21} />
                </span>
                <div>
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.07em] text-amber-700">
                    Stock Alerts
                  </p>
                  <h2 className="text-[1.45rem] font-extrabold text-[#0A2453]">
                    Never Miss a Fast-Moving Medicine
                  </h2>
                </div>
              </div>
              <p className="mt-3 text-[14px] leading-[1.6] text-[#455A79]">
                Set custom minimum and maximum thresholds per SKU. Smart Pharma automatically groups critical shortages into ready-to-send distributor order lists.
              </p>

              <div className="mt-6 space-y-3">
                {[
                  {
                    name: "Augmentin 625 Duo",
                    stock: "4 strips left",
                    level: "Critical",
                    badgeClass: "bg-red-50 text-red-700 ring-red-200",
                    barWidth: "18%",
                    barClass: "bg-red-500",
                  },
                  {
                    name: "Montair LC Tablet",
                    stock: "14 strips left",
                    level: "Reorder Soon",
                    badgeClass: "bg-amber-50 text-amber-700 ring-amber-200",
                    barWidth: "42%",
                    barClass: "bg-amber-500",
                  },
                  {
                    name: "Shelcal 500mg",
                    stock: "38 strips left",
                    level: "Healthy",
                    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
                    barWidth: "82%",
                    barClass: "bg-[#13A65E]",
                  },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="rounded-2xl border border-[#E6EFFA] bg-[#F9FCFF] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[14px] font-extrabold text-[#0A2453]">
                        {row.name}
                      </p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${row.badgeClass}`}
                      >
                        {row.level}
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 rounded-full bg-[#E6EFFA]">
                      <div
                        className={`h-full rounded-full ${row.barClass}`}
                        style={{ width: row.barWidth }}
                      />
                    </div>
                    <p className="mt-1.5 text-[12px] font-semibold text-[#526582]">
                      {row.stock} · Auto-added to evening purchase suggestion
                    </p>
                  </div>
                ))}
              </div>
            </MotionReveal>

            {/* Batch & Expiry Tracking */}
            <MotionReveal
              delay={0.07}
              className="flex flex-col rounded-3xl border border-[#DCE8F8] bg-white p-7 shadow-[0_18px_42px_-26px_rgba(10,36,83,0.18)]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1565D8] ring-1 ring-[#CFE2FA]">
                  <ShieldAlert size={21} />
                </span>
                <div>
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.07em] text-[#1565D8]">
                    Batch &amp; Expiry Tracking
                  </p>
                  <h2 className="text-[1.45rem] font-extrabold text-[#0A2453]">
                    Protect Margins With FIFO Control
                  </h2>
                </div>
              </div>
              <p className="mt-3 text-[14px] leading-[1.6] text-[#455A79]">
                Every strip is tracked down to its exact batch number, MRP, purchase rate, and expiry date — surfacing earliest-expiring stock automatically at billing.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {[
                  {
                    window: "0–30 Days",
                    action: "Return Immediately",
                    count: "2 Batches",
                    style: "border-red-200 bg-red-50/70 text-red-800",
                    dot: "bg-red-500",
                  },
                  {
                    window: "31–60 Days",
                    action: "Prioritize Sale",
                    count: "5 Batches",
                    style: "border-amber-200 bg-amber-50/70 text-amber-800",
                    dot: "bg-amber-500",
                  },
                  {
                    window: "61–90 Days",
                    action: "Plan Supplier Debit",
                    count: "9 Batches",
                    style: "border-sky-200 bg-sky-50/80 text-sky-900",
                    dot: "bg-[#1565D8]",
                  },
                ].map((tier) => (
                  <div
                    key={tier.window}
                    className={`rounded-2xl border p-4 ${tier.style}`}
                  >
                    <span className={`inline-block h-2.5 w-2.5 rounded-full ${tier.dot}`} />
                    <p className="mt-2.5 text-[15px] font-extrabold">
                      {tier.window}
                    </p>
                    <p className="mt-0.5 text-[12px] font-bold opacity-85">
                      {tier.count}
                    </p>
                    <p className="mt-2 text-[11.5px] font-semibold">
                      {tier.action}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl bg-[#F4F9FF] p-4 ring-1 ring-[#DCE8F8]">
                <p className="text-[12.5px] font-extrabold text-[#0A2453]">
                  How FIFO saves money daily:
                </p>
                <p className="mt-1 text-[13px] leading-[1.55] text-[#455A79]">
                  During checkout, cashiers are guided to pick the earliest valid expiry batch first, reducing write-offs and avoiding missed distributor return deadlines.
                </p>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* 7. Retail Business Reports */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="mx-auto max-w-[680px] text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5FF] px-3.5 py-1 text-[12.5px] font-bold text-[#1565D8]">
              <BarChart3 size={14} /> Retail Business Reports
            </span>
            <h2 className="mt-3 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
              Close Every Evening With Total Financial Clarity
            </h2>
            <p className="mt-3 text-[15px] text-[#455A79]">
              One-click daily, weekly, and monthly summaries built for store owners and accountants — no spreadsheets required.
            </p>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Daily Cash & UPI Register",
                desc: "Reconcile counter cash, card swipes, UPI receipts, and credit bills in under a minute.",
                metric: "Shift Close Ready",
              },
              {
                title: "Item-Wise Margin Analysis",
                desc: "See exact net margin across ethical brands, generics, OTC wellness, and surgical goods.",
                metric: "Profit Insight",
              },
              {
                title: "GST GSTR-1 & HSN Export",
                desc: "Tax-slab summaries ready to share cleanly with your CA every month.",
                metric: "Compliance Ready",
              },
              {
                title: "Fast & Dead-Stock Report",
                desc: "Identify top revenue drivers alongside shelves that haven't moved in 90+ days.",
                metric: "Capital Health",
              },
              {
                title: "Cashier Performance Log",
                desc: "Track bill count, average checkout speed, discounts given, and return approvals.",
                metric: "Staff Accountability",
              },
              {
                title: "Expiry Loss Prevention Log",
                desc: "Measure recovered value from timely supplier returns and FIFO batch rotation.",
                metric: "Zero Leakage",
              },
            ].map((rep, i) => (
              <MotionReveal key={rep.title} delay={i * 0.04}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-[#DCE8F8] bg-[#F9FCFF] p-6 transition hover:border-[#1565D8]/45 hover:bg-white">
                  <div>
                    <span className="inline-flex rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#1565D8] ring-1 ring-[#DCE8F8]">
                      {rep.metric}
                    </span>
                    <h3 className="mt-4 text-[16px] font-extrabold text-[#0A2453]">
                      {rep.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.6] text-[#455A79]">
                      {rep.desc}
                    </p>
                  </div>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Retail Workflow (4-Step Horizontal Journey) */}
      <section className="border-y border-[#E3EEFB] bg-[#F4F9FF] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="max-w-[640px]">
            <p className="text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
              Retail Workflow
            </p>
            <h2 className="mt-2 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
              From Morning Opening to Evening Settlement
            </h2>
          </MotionReveal>

          <div className="relative mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Morning Alerts Review",
                desc: "Check low-stock suggestions, expiring batches, and due patient refills right at opening.",
                icon: BellRing,
              },
              {
                step: "02",
                title: "Rapid POS Checkout",
                desc: "Scan medicines, offer same-salt substitutes if needed, and issue GST bills in seconds.",
                icon: Receipt,
              },
              {
                step: "03",
                title: "Inward Stock Verification",
                desc: "Post supplier purchase bills with automatic batch, rack, and MRP verification.",
                icon: PackageCheck,
              },
              {
                step: "04",
                title: "Day-End Closing Report",
                desc: "Verify UPI/cash totals, profit summary, and auto-generated purchase reorder lists.",
                icon: BarChart3,
              },
            ].map((wf, i) => {
              const Icon = wf.icon;
              return (
                <MotionReveal key={wf.step} delay={i * 0.06}>
                  <div className="relative h-full rounded-3xl border border-[#DCE8F8] bg-white p-6">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1565D8] text-white">
                        <Icon size={20} />
                      </span>
                      <span className="text-[1.8rem] font-extrabold text-[#DCE8F8]">
                        {wf.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-[16.5px] font-extrabold text-[#0A2453]">
                      {wf.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.6] text-[#455A79]">
                      {wf.desc}
                    </p>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Benefits */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="mx-auto max-w-[660px] text-center">
            <p className="text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[#13A65E]">
              Key Benefits
            </p>
            <h2 className="mt-2 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
              Measurable Improvements From Day One
            </h2>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Cut counter wait times dramatically during peak doctor hours",
              "Save thousands monthly by catching near-expiry batches early",
              "Zero billing mistakes with locked MRP, batch, and GST slabs",
              "Increase repeat chronic-care revenue via timely refill nudges",
              "Train new counter staff in under an hour with an intuitive UI",
              "Ready for smooth expansion into a second store or wholesale desk",
            ].map((benefit, idx) => (
              <MotionReveal key={benefit} delay={idx * 0.04}>
                <div className="flex h-full items-start gap-3.5 rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF] p-5">
                  <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0 text-[#13A65E]"
                  />
                  <p className="text-[14.5px] font-bold leading-[1.5] text-[#0A2453]">
                    {benefit}
                  </p>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. CTA */}
      <section className="pb-18 pt-2 sm:pb-22">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#1565D8] via-[#125BC4] to-[#0A2453] p-8 text-white shadow-[0_24px_54px_-22px_rgba(21,101,216,0.5)] sm:p-12">
            <div className="relative z-10 flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
              <div className="max-w-[600px]">
                <span className="inline-flex rounded-full bg-white/15 px-3.5 py-1 text-[12px] font-bold text-sky-100">
                  Retail Management Demo
                </span>
                <h2 className="mt-3 text-[1.75rem] font-extrabold leading-[1.18] sm:text-[2.25rem]">
                  Upgrade Your Pharmacy Counter Today
                </h2>
                <p className="mt-2.5 text-[15px] text-sky-100/85">
                  See how fast Smart Pharma POS runs with your own medicine catalog, rack mapping, and GST bill format.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14.5px] font-extrabold text-[#0A2453] transition hover:bg-[#EFF6FF]"
                >
                  Schedule Free Demo <ArrowRight size={16} />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-[14px] font-bold text-white transition hover:bg-white/20"
                >
                  All Services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
