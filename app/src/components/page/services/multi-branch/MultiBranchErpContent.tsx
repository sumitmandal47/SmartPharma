import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  GitBranch,
  Globe2,
  KeyRound,
  Layers3,
  Lock,
  Minus,
  Network,
  PackageCheck,
  PieChart,
  SendToBack,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  Users2,
} from "lucide-react";
import ServiceBreadcrumbs from "../ServiceBreadcrumbs";
import MotionReveal from "../MotionReveal";
import MultiBranchInventoryMatrix from "./MultiBranchInventoryMatrix";

const ROLE_MATRIX = [
  {
    permission: "View Consolidated Branch P&L",
    owner: true,
    manager: false,
    pharmacist: false,
    cashier: false,
    accountant: true,
  },
  {
    permission: "Approve Inter-Branch Transfers",
    owner: true,
    manager: true,
    pharmacist: false,
    cashier: false,
    accountant: false,
  },
  {
    permission: "Create Centralized Purchase Orders",
    owner: true,
    manager: true,
    pharmacist: false,
    cashier: false,
    accountant: true,
  },
  {
    permission: "Dispense Schedule H & Salt Substitutes",
    owner: true,
    manager: true,
    pharmacist: true,
    cashier: false,
    accountant: false,
  },
  {
    permission: "POS Billing & Day-End Cash Close",
    owner: true,
    manager: true,
    pharmacist: true,
    cashier: true,
    accountant: false,
  },
  {
    permission: "Export GST GSTR-1 / Audit Ledgers",
    owner: true,
    manager: false,
    pharmacist: false,
    cashier: false,
    accountant: true,
  },
];

function PermCell({ allowed }: { allowed: boolean }) {
  return allowed ? (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
      <Check size={14} strokeWidth={3} />
    </span>
  ) : (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-400">
      <Minus size={14} strokeWidth={2.5} />
    </span>
  );
}

export default function MultiBranchErpContent() {
  return (
    <>
      {/* 1. Multi-Branch ERP Hero (Centered Command-Center Aesthetic) */}
      <section className="relative overflow-hidden border-b border-[#D7E8F8] bg-[#F5FAFF] pb-16 pt-8 sm:pb-22 sm:pt-10">
        {/* Subtle Architectural Grid Pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#dceafa_1px,transparent_1px),linear-gradient(to_bottom,#dceafa_1px,transparent_1px)] bg-[size:44px_44px] opacity-45"
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center">
            <ServiceBreadcrumbs
              items={[
                { label: "Services", href: "/services" },
                { label: "Multi-Branch ERP" },
              ]}
            />
          </div>

          <div className="mx-auto mt-8 max-w-[820px] text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#BAE0FD] bg-white px-4 py-1.5 text-[12.5px] font-bold text-[#026AA2] shadow-sm">
              <Store size={14} /> Enterprise Multi-Branch ERP
            </span>
            <h1 className="mt-5 text-[2.3rem] font-extrabold leading-[1.09] tracking-[-0.03em] text-[#0A2453] sm:text-[3.2rem] lg:text-[3.6rem]">
              One Command Center for Every Pharmacy, Godown &amp; City
            </h1>
            <p className="mx-auto mt-4 max-w-[650px] text-[16px] leading-[1.68] text-[#455A79]">
              Scale seamlessly from 2 stores to 50+ outlets. Sync live inventory centrally, isolate GSTINs per legal entity, execute tracked stock transfers, and monitor branch-wise profitability in real time.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#0284C7] px-7 py-3.5 text-[14.5px] font-bold text-white shadow-[0_14px_30px_-14px_rgba(2,132,199,0.65)] transition hover:bg-[#0369A1]"
              >
                Book Enterprise Demo <ArrowRight size={16} />
              </Link>
              <a
                href="#branch-network"
                className="inline-flex items-center gap-2 rounded-full border border-[#CFE2FA] bg-white px-6 py-3.5 text-[14.5px] font-bold text-[#0A2453] transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                Explore Branch Architecture
              </a>
            </div>
          </div>

          {/* Wide Command Topology Card */}
          <div className="mx-auto mt-12 max-w-[1060px] rounded-[28px] border border-[#CBE2F6] bg-white p-6 shadow-[0_28px_60px_-30px_rgba(10,36,83,0.22)] sm:p-8">
            <div className="flex flex-col items-center">
              <div className="flex w-full max-w-[360px] items-center justify-between rounded-2xl bg-[#0A2453] px-5 py-4 text-white shadow-lg">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0284C7]">
                    <Globe2 size={20} />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-sky-200">
                      Central HQ Console
                    </p>
                    <p className="text-[15px] font-extrabold">
                      Master Owner Account
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Synced
                </span>
              </div>

              <div className="h-7 w-0.5 bg-[#94C5EC]" />
              <div className="hidden h-0.5 w-[78%] bg-[#94C5EC] sm:block" />

              <div className="mt-4 grid w-full grid-cols-1 gap-4 sm:mt-0 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { name: "Main Market", type: "Flagship Retail", sales: "₹1.8L/day", status: "Online" },
                  { name: "Hospital Square", type: "24×7 Store", sales: "₹2.4L/day", status: "Online" },
                  { name: "Airport Road", type: "Express Outlet", sales: "₹96K/day", status: "Online" },
                  { name: "Central Godown", type: "Wholesale Hub", sales: "₹8.6L/day", status: "Online" },
                ].map((node) => (
                  <div key={node.name} className="flex flex-col items-center">
                    <div className="hidden h-5 w-0.5 bg-[#94C5EC] sm:block" />
                    <div className="w-full rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF] p-4 transition hover:border-[#0284C7]/50 hover:bg-white">
                      <div className="flex items-center justify-between">
                        <Store size={17} className="text-[#0284C7]" />
                        <span className="rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-bold text-[#0E5B33]">
                          {node.status}
                        </span>
                      </div>
                      <p className="mt-2.5 text-[14.5px] font-extrabold text-[#0A2453]">
                        {node.name}
                      </p>
                      <p className="text-[11.5px] font-semibold text-[#526582]">
                        {node.type}
                      </p>
                      <p className="mt-2 border-t border-[#E6EFFA] pt-2 text-[12.5px] font-extrabold text-[#026AA2]">
                        {node.sales}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Centralized Business Management */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="max-w-[660px]">
            <p className="text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[#0284C7]">
              Centralized Business Management
            </p>
            <h2 className="mt-2 text-[1.9rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.35rem]">
              Unified Governance Without Mixing Legal Books
            </h2>
            <p className="mt-3 text-[15px] leading-[1.68] text-[#455A79]">
              Control catalog masters, pricing policies, and approvals centrally while keeping every registered company&apos;s GSTIN, invoice series, and accounting books cleanly isolated.
            </p>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Lock,
                title: "Strict Multi-Company Isolation",
                desc: "Separate Pvt Ltd, LLP, and proprietorship entities inside one owner login with zero data cross-over.",
              },
              {
                icon: Layers3,
                title: "Master Catalog & Pricing Push",
                desc: "Update MRP, HSN, GST slabs, or discount rules once at HQ and propagate instantaneously across branches.",
              },
              {
                icon: Activity,
                title: "Real-Time Operational Pulse",
                desc: "Watch live bill volume, cash drawer status, and pending stock requests from anywhere on desktop or mobile.",
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <MotionReveal key={item.title} delay={i * 0.06}>
                  <div className="h-full rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF] p-7">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F4FE] text-[#026AA2]">
                      <Icon size={22} />
                    </span>
                    <h3 className="mt-5 text-[17.5px] font-extrabold text-[#0A2453]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.62] text-[#455A79]">
                      {item.desc}
                    </p>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Multiple Branch Management */}
      <section
        id="branch-network"
        className="border-y border-[#DCE8F8] bg-[#071E46] py-16 text-white sm:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <MotionReveal>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#7DD3FC]">
                <GitBranch size={14} /> Multiple Branch Management
              </span>
              <h2 className="mt-3 text-[1.9rem] font-extrabold leading-[1.15] sm:text-[2.35rem]">
                Launch New Stores in Hours, Not Weeks
              </h2>
              <p className="mt-3.5 text-[15px] leading-[1.68] text-sky-100/82">
                Clone approved workflows, master medicine catalogs, printer settings, and user templates when opening a new branch. Monitor every store&apos;s health side-by-side without logging in and out.
              </p>
            </MotionReveal>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  branch: "City Center Flagship",
                  meta: "GSTIN • 4 POS Counters",
                  health: "₹52.4L / mo",
                  alert: "2 low-stock items",
                },
                {
                  branch: "Apollo Enclave 24×7",
                  meta: "GSTIN • 3 POS Counters",
                  health: "₹68.1L / mo",
                  alert: "All shelves healthy",
                },
                {
                  branch: "Westside Medical Hub",
                  meta: "Sub-Depot • 2 Counters",
                  health: "₹31.8L / mo",
                  alert: "1 transfer in transit",
                },
                {
                  branch: "Central Bulk Warehouse",
                  meta: "Wholesale • Cold Storage",
                  health: "₹2.1Cr / mo",
                  alert: "4 POs awaiting GRN",
                },
              ].map((b, i) => (
                <MotionReveal key={b.branch} delay={i * 0.05}>
                  <div className="rounded-2xl border border-white/14 bg-white/7 p-5">
                    <div className="flex items-center justify-between">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0284C7] text-white">
                        <Building2 size={16} />
                      </span>
                      <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-300">
                        Active
                      </span>
                    </div>
                    <h3 className="mt-3.5 text-[15.5px] font-extrabold text-white">
                      {b.branch}
                    </h3>
                    <p className="text-[12px] text-sky-200/75">{b.meta}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[12px]">
                      <span className="font-extrabold text-[#7DD3FC]">
                        {b.health}
                      </span>
                      <span className="font-medium text-sky-100/75">
                        {b.alert}
                      </span>
                    </div>
                  </div>
                </MotionReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Centralized Inventory (Interactive Searchable Matrix) */}
      <section className="bg-[#F8FBFF] py-16 sm:py-22">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-[650px]">
              <p className="text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[#0284C7]">
                Centralized Inventory
              </p>
              <h2 className="mt-2 text-[1.9rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.35rem]">
                See Every Strip Across Every Store Instantly
              </h2>
            </div>
            <p className="max-w-[380px] text-[14.5px] leading-[1.6] text-[#455A79]">
              Instead of over-ordering while stock sits idle at another branch, check live warehouse and sister-store availability in seconds.
            </p>
          </MotionReveal>

          <MultiBranchInventoryMatrix />
        </div>
      </section>

      {/* 5. Inter-Branch Stock Transfer (4-Stage Pipeline) */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="mx-auto max-w-[680px] text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4FE] px-3.5 py-1 text-[12.5px] font-bold text-[#026AA2]">
              <SendToBack size={14} /> Inter-Branch Stock Transfer
            </span>
            <h2 className="mt-3 text-[1.9rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.35rem]">
              Audited Stock Movement Without Inventory Drift
            </h2>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                stage: "Stage 01",
                title: "Store Requisition",
                desc: "Branch managers raise digital stock indents for fast-movers or urgent prescriptions.",
                icon: ShoppingCart,
              },
              {
                stage: "Stage 02",
                title: "HQ / Godown Approval",
                desc: "Central team verifies batch expiry, approves quantities, and reserves stock automatically.",
                icon: ShieldCheck,
              },
              {
                stage: "Stage 03",
                title: "Challan & Transit Log",
                desc: "Generate internal transfer challans and monitor in-transit stock clearly until arrival.",
                icon: Truck,
              },
              {
                stage: "Stage 04",
                title: "Barcode Receive & Sync",
                desc: "Receiving branch confirms exact batches so both ledgers update with full audit history.",
                icon: PackageCheck,
              },
            ].map((s, i) => {
              const Icon = s.icon;
              return (
                <MotionReveal key={s.stage} delay={i * 0.06}>
                  <div className="flex h-full flex-col rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF] p-6">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0284C7] text-white">
                        <Icon size={20} />
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#026AA2] ring-1 ring-[#CFE2FA]">
                        {s.stage}
                      </span>
                    </div>
                    <h3 className="mt-5 text-[16.5px] font-extrabold text-[#0A2453]">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.6] text-[#455A79]">
                      {s.desc}
                    </p>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Branch-Wise Sales Reports + 9. Business Analytics */}
      <section className="border-y border-[#E3EEFB] bg-[#F4F9FF] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Branch-Wise Sales Reports */}
            <MotionReveal className="rounded-3xl border border-[#DCE8F8] bg-white p-7 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E6F4FE] text-[#026AA2]">
                  <BarChart3 size={21} />
                </span>
                <div>
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.07em] text-[#0284C7]">
                    Branch-Wise Sales Reports
                  </p>
                  <h2 className="text-[1.45rem] font-extrabold text-[#0A2453]">
                    Compare Every Store Side by Side
                  </h2>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  { branch: "Hospital Square 24×7", val: "₹68.1L", pct: "94%", margin: "24.2%" },
                  { branch: "Main Market Flagship", val: "₹52.4L", pct: "76%", margin: "22.8%" },
                  { branch: "Airport Road Express", val: "₹38.6L", pct: "58%", margin: "21.5%" },
                  { branch: "Westside Medical Hub", val: "₹31.8L", pct: "48%", margin: "23.1%" },
                ].map((bar) => (
                  <div key={bar.branch}>
                    <div className="flex items-center justify-between text-[13.5px]">
                      <span className="font-extrabold text-[#0A2453]">
                        {bar.branch}
                      </span>
                      <span className="font-bold text-[#026AA2]">
                        {bar.val}{" "}
                        <span className="text-[11.5px] font-semibold text-[#526582]">
                          ({bar.margin} GM)
                        </span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-3 rounded-full bg-[#EAF2FB]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#1565D8]"
                        style={{ width: bar.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </MotionReveal>

            {/* Business Analytics */}
            <MotionReveal
              delay={0.07}
              className="flex flex-col rounded-3xl border border-[#DCE8F8] bg-white p-7 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E4F8EE] text-[#0F5F35]">
                  <PieChart size={21} />
                </span>
                <div>
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.07em] text-[#13A65E]">
                    Business Analytics
                  </p>
                  <h2 className="text-[1.45rem] font-extrabold text-[#0A2453]">
                    Executive KPIs Built for Decisions
                  </h2>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                {[
                  { label: "Group Net Margin", value: "23.1%", note: "+1.9% vs last quarter" },
                  { label: "Inventory Turnover", value: "7.4×", note: "Annualized rate" },
                  { label: "Dead-Stock Ratio", value: "2.8%", note: "Down from 6.1%" },
                  { label: "Expiry Exposure", value: "0.9%", note: "Below 1.5% target" },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-[#E6EFFA] bg-[#F8FBFF] p-4"
                  >
                    <p className="text-[11.5px] font-bold text-[#526582]">
                      {kpi.label}
                    </p>
                    <p className="mt-1 text-[1.75rem] font-extrabold text-[#0A2453]">
                      {kpi.value}
                    </p>
                    <p className="text-[11.5px] font-semibold text-[#13A65E]">
                      {kpi.note}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-5 rounded-2xl bg-[#F0F9FF] px-4 py-3 text-[13px] font-medium text-[#1E3354] ring-1 ring-[#D4EAFC]">
                Automated executive digests summarize revenue mix (Rx vs OTC vs Wholesale), top-performing molecules, and cash flow across every entity.
              </p>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* 7. Employee & Role Management (RBAC Matrix Table) */}
      <section className="bg-white py-16 sm:py-22">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-[640px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5FF] px-3.5 py-1 text-[12.5px] font-bold text-[#1565D8]">
                <KeyRound size={14} /> Employee &amp; Role Management
              </span>
              <h2 className="mt-3 text-[1.9rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.35rem]">
                Granular Permissions &amp; Complete Audit Logs
              </h2>
            </div>
            <p className="max-w-[380px] text-[14.5px] leading-[1.6] text-[#455A79]">
              Assign exact screen-level permissions per branch and track who edited a bill, applied a discount, or approved a transfer.
            </p>
          </MotionReveal>

          <div className="overflow-hidden rounded-3xl border border-[#DCE8F8] bg-white shadow-[0_18px_42px_-26px_rgba(10,36,83,0.18)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-[13.5px]">
                <thead className="border-b border-[#E3EEFB] bg-[#0A2453] text-[12px] font-extrabold uppercase tracking-[0.05em] text-white">
                  <tr>
                    <th className="px-6 py-4">Capability / Module</th>
                    <th className="px-4 py-4 text-center">Owner</th>
                    <th className="px-4 py-4 text-center">Manager</th>
                    <th className="px-4 py-4 text-center">Pharmacist</th>
                    <th className="px-4 py-4 text-center">Cashier</th>
                    <th className="px-6 py-4 text-center">Accountant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3FA]">
                  {ROLE_MATRIX.map((row) => (
                    <tr
                      key={row.permission}
                      className="transition-colors hover:bg-[#F8FBFF]"
                    >
                      <td className="px-6 py-4 font-bold text-[#0A2453]">
                        {row.permission}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <PermCell allowed={row.owner} />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <PermCell allowed={row.manager} />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <PermCell allowed={row.pharmacist} />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <PermCell allowed={row.cashier} />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <PermCell allowed={row.accountant} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Centralized Purchase Management */}
      <section className="border-y border-[#E3EEFB] bg-[#F8FBFF] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <MotionReveal>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4FE] px-3.5 py-1 text-[12.5px] font-bold text-[#026AA2]">
                <Network size={14} /> Centralized Purchase Management
              </span>
              <h2 className="mt-4 text-[1.9rem] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#0A2453] sm:text-[2.35rem]">
                Negotiate Better Rates With Consolidated Buying
              </h2>
              <p className="mt-3.5 text-[15px] leading-[1.68] text-[#455A79]">
                Pool purchase demand from every retail store and godown into a single master PO — unlocking volume slabs, consistent vendor terms, and simplified inward accounting.
              </p>
            </MotionReveal>

            <div className="space-y-3.5">
              {[
                {
                  title: "Auto-Aggregated Branch Demand",
                  desc: "Combines low-stock triggers from all outlets into one clean purchase queue.",
                },
                {
                  title: "Vendor Rate & Scheme Comparison",
                  desc: "Compare supplier quotes side by side before releasing final bulk POs.",
                },
                {
                  title: "Split Allocation on Arrival",
                  desc: "Receive at the central godown and allocate cartons straight to branch bins.",
                },
              ].map((step, i) => (
                <MotionReveal key={step.title} delay={i * 0.06}>
                  <div className="flex items-start gap-4 rounded-2xl border border-[#DCE8F8] bg-white p-5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0284C7] text-sm font-extrabold text-white">
                      0{i + 1}
                    </span>
                    <div>
                      <h3 className="text-[15.5px] font-extrabold text-[#0A2453]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[13.5px] text-[#455A79]">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </MotionReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. Benefits */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="mx-auto max-w-[660px] text-center">
            <p className="text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[#0284C7]">
              Enterprise ERP Benefits
            </p>
            <h2 className="mt-2 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
              Grow Faster Without Losing Operational Control
            </h2>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Users2, text: "Manage unlimited staff with branch-locked role controls" },
              { icon: CheckCircle2, text: "Cut duplicate purchasing with cross-branch visibility" },
              { icon: ShieldCheck, text: "Maintain audit-ready GST separation per company" },
              { icon: Activity, text: "Monitor every store's daily sales remotely in real time" },
              { icon: SendToBack, text: "Move slow-moving stock to high-demand outlets quickly" },
              { icon: BarChart3, text: "Standardize margins, schemes & reporting across cities" },
            ].map((b, i) => {
              const Icon = b.icon;
              return (
                <MotionReveal key={b.text} delay={i * 0.04}>
                  <div className="flex h-full items-start gap-3.5 rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF] p-5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F4FE] text-[#026AA2]">
                      <Icon size={18} />
                    </span>
                    <p className="text-[14px] font-bold leading-[1.5] text-[#0A2453]">
                      {b.text}
                    </p>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. CTA */}
      <section className="pb-18 pt-2 sm:pb-22">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-7 rounded-[28px] bg-gradient-to-r from-[#0A2453] via-[#0B3C73] to-[#0284C7] p-8 text-white shadow-[0_24px_54px_-24px_rgba(2,132,199,0.5)] sm:p-12 md:flex-row md:items-center">
            <div className="max-w-[600px]">
              <span className="inline-flex rounded-full bg-white/15 px-3.5 py-1 text-[12px] font-bold text-sky-100">
                Multi-Branch ERP Consultation
              </span>
              <h2 className="mt-3 text-[1.75rem] font-extrabold leading-[1.18] sm:text-[2.25rem]">
                Unify Your Entire Pharmacy Network on One Platform
              </h2>
              <p className="mt-2.5 text-[15px] text-sky-100/85">
                Get a tailored rollout blueprint covering branch hierarchy, GST separation, transfer rules, and staff training.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14.5px] font-extrabold text-[#0A2453] transition hover:bg-[#EFF6FF]"
              >
                Book ERP Walkthrough <ArrowRight size={16} />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-[14px] font-bold text-white transition hover:bg-white/20"
              >
                View All Services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
