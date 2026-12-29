import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  BarChart4,
  Boxes,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  FileText,
  Layers,
  MapPin,
  PackageOpen,
  Scale,
  ShieldCheck,
  Store,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import ServiceBreadcrumbs from "../ServiceBreadcrumbs";
import MotionReveal from "../MotionReveal";
import WholesaleLedgerTable from "./WholesaleLedgerTable";

export default function WholesaleDistributionContent() {
  return (
    <>
      {/* 1. Wholesale Hero (Dark Industrial B2B Theme) */}
      <section className="relative overflow-hidden bg-[#071E46] pb-18 pt-8 text-white sm:pb-24 sm:pt-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_15%,rgba(21,101,216,0.38),transparent_68%),radial-gradient(45%_45%_at_5%_90%,rgba(217,119,6,0.16),transparent_70%)]"
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <ServiceBreadcrumbs
            variant="dark"
            items={[
              { label: "Services", href: "/services" },
              { label: "Wholesale Distribution" },
            ]}
          />

          <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-1.5 text-[12.5px] font-bold text-amber-300 ring-1 ring-white/15">
                <Truck size={14} /> B2B Pharma Distribution Engine
              </span>
              <h1 className="mt-5 text-[2.25rem] font-extrabold leading-[1.09] tracking-[-0.03em] sm:text-[3.1rem] lg:text-[3.45rem]">
                High-Volume Supply, Controlled Credit &amp; Clean Ledgers
              </h1>
              <p className="mt-4 max-w-[600px] text-[16px] leading-[1.68] text-sky-100/82">
                Purpose-built for pharma wholesalers, stockists, and CFA agencies. Process bulk party orders with free-quantity trade schemes, enforce credit limits before dispatch, manage godown racks, and reconcile outstanding dues effortlessly.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14.5px] font-extrabold text-[#0A2453] transition hover:bg-[#EFF6FF]"
                >
                  Book Wholesale Demo <ArrowRight size={16} />
                </Link>
                <a
                  href="#outstanding-ledger"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/8 px-6 py-3.5 text-[14.5px] font-bold text-white transition hover:bg-white/15"
                >
                  Inspect Ledger Console
                </a>
              </div>
            </div>

            {/* Dark Dispatch Telemetry Panel */}
            <div className="rounded-3xl border border-white/15 bg-white/7 p-6 backdrop-blur-sm sm:p-7">
              <div className="flex items-center justify-between border-b border-white/12 pb-4">
                <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#93C5FD]">
                  Daily Distribution Snapshot
                </p>
                <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  4 Routes Active
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                {[
                  { label: "Bulk Orders Today", value: "86", note: "1,420 line items" },
                  { label: "Dispatch Value", value: "₹14.8L", note: "100% GST billed" },
                  { label: "Collections Logged", value: "₹9.2L", note: "RTGS, Cheque & UPI" },
                  { label: "Scheme Savings", value: "₹38.4K", note: "Auto-applied slabs" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-[#0A2453]/65 p-4"
                  >
                    <p className="text-[11.5px] font-semibold text-sky-200/75">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-[1.6rem] font-extrabold text-white">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-sky-300/70">
                      {stat.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Bulk Order Management (Structured Slab & Scheme Table) */}
      <section className="bg-white py-16 sm:py-22">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <MotionReveal>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1 text-[12.5px] font-bold text-amber-800 ring-1 ring-amber-200">
                <Boxes size={14} /> Bulk Order Management
              </span>
              <h2 className="mt-4 text-[1.9rem] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#0A2453] sm:text-[2.35rem]">
                Automate Trade Slabs, Free Schemes &amp; Route Picking
              </h2>
              <p className="mt-3.5 text-[15px] leading-[1.68] text-[#455A79]">
                Eliminate manual rate calculations for high-volume chemists. Apply custom party-wise price tiers, bonus deals (e.g., 10+1, 25+3), and seasonal cash discounts automatically during order entry.
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  "Import retailer order sheets or capture phone orders rapidly",
                  "Auto-apply company-funded and distributor free-quantity schemes",
                  "Generate picking slips sorted by godown rack and delivery route",
                  "Convert approved orders to challans & GST invoices in one click",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[14px] font-semibold text-[#1E3354]"
                  >
                    <CheckCircle2
                      size={17}
                      className="mt-0.5 shrink-0 text-[#1565D8]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </MotionReveal>

            <MotionReveal delay={0.07}>
              <div className="overflow-hidden rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF]">
                <div className="flex items-center justify-between border-b border-[#DCE8F8] bg-white px-6 py-4">
                  <p className="text-[13.5px] font-extrabold text-[#0A2453]">
                    Active Wholesale Scheme Matrix
                  </p>
                  <span className="rounded-full bg-[#EEF5FF] px-3 py-1 text-[11px] font-bold text-[#1565D8]">
                    Auto-Applied at Billing
                  </span>
                </div>
                <div className="divide-y divide-[#E3EEFB] px-6 py-2">
                  {[
                    {
                      sku: "Pan-D Capsule (Box of 10)",
                      deal: "10 + 1 Free",
                      slab: "₹1,420 / box",
                      tier: "Gold Retailers",
                    },
                    {
                      sku: "Azithral 500mg (Master Pack)",
                      deal: "20 + 2 Free",
                      slab: "₹98.50 PTR",
                      tier: "All Parties",
                    },
                    {
                      sku: "Amoxycillin 625 Duo",
                      deal: "5% CD + 10+1",
                      slab: "₹164.00 PTR",
                      tier: "Hospital Supply",
                    },
                    {
                      sku: "Electral ORS Case (50 pcs)",
                      deal: "Flat 8% Trade",
                      slab: "₹845 / case",
                      tier: "Route Dispatch",
                    },
                  ].map((row) => (
                    <div
                      key={row.sku}
                      className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[1.4fr_0.9fr_0.8fr] sm:items-center"
                    >
                      <div>
                        <p className="text-[14px] font-extrabold text-[#0A2453]">
                          {row.sku}
                        </p>
                        <p className="text-[11.5px] font-semibold text-[#526582]">
                          {row.tier}
                        </p>
                      </div>
                      <span className="w-fit rounded-lg bg-amber-100/80 px-2.5 py-1 text-[12px] font-extrabold text-amber-900">
                        {row.deal}
                      </span>
                      <p className="text-[13.5px] font-extrabold text-[#1565D8] sm:text-right">
                        {row.slab}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* 3. Distributor Management & 4. Retailer Management (Side-by-Side Split) */}
      <section className="border-y border-[#E3EEFB] bg-[#F4F9FF] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Distributor Management */}
            <MotionReveal className="flex flex-col rounded-3xl border border-[#DCE8F8] bg-white p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A2453] text-white">
                  <Factory size={22} />
                </span>
                <div>
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.07em] text-[#1565D8]">
                    Distributor Management
                  </p>
                  <h2 className="text-[1.45rem] font-extrabold text-[#0A2453]">
                    Upstream Suppliers &amp; CFA Control
                  </h2>
                </div>
              </div>
              <p className="mt-4 text-[14.5px] leading-[1.65] text-[#455A79]">
                Manage manufacturer depots, super-stockists, and C&amp;F agents from a unified supplier desk with complete purchase history and claim reconciliation.
              </p>
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  "Supplier DL & GSTIN tracking",
                  "Inward GRN & rate variance checks",
                  "Breakage & expiry claim notes",
                  "Scheme receivable reconciliation",
                ].map((pt) => (
                  <div
                    key={pt}
                    className="flex items-center gap-2 rounded-xl border border-[#E6EFFA] bg-[#F8FBFF] px-3.5 py-2.5 text-[13px] font-bold text-[#0A2453]"
                  >
                    <ShieldCheck size={15} className="shrink-0 text-[#1565D8]" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </MotionReveal>

            {/* Retailer Management */}
            <MotionReveal
              delay={0.07}
              className="flex flex-col rounded-3xl border border-[#DCE8F8] bg-white p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1565D8] text-white">
                  <Store size={22} />
                </span>
                <div>
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.07em] text-[#13A65E]">
                    Retailer Management
                  </p>
                  <h2 className="text-[1.45rem] font-extrabold text-[#0A2453]">
                    Downstream Chemists &amp; Hospitals
                  </h2>
                </div>
              </div>
              <p className="mt-4 text-[14.5px] leading-[1.65] text-[#455A79]">
                Organize hundreds of retail medical shops, nursing homes, and clinics by territory, delivery beat, credit window, and preferred discount tier.
              </p>
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  "Area & beat-wise party grouping",
                  "Individual credit limit auto-lock",
                  "Valid Drug License expiry alerts",
                  "Monthly purchase loyalty slabs",
                ].map((pt) => (
                  <div
                    key={pt}
                    className="flex items-center gap-2 rounded-xl border border-[#E6EFFA] bg-[#F8FBFF] px-3.5 py-2.5 text-[13px] font-bold text-[#0A2453]"
                  >
                    <Users size={15} className="shrink-0 text-[#13A65E]" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* 5. Purchase & Sales Management (Dual Flow) */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="mx-auto max-w-[680px] text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5FF] px-3.5 py-1 text-[12.5px] font-bold text-[#1565D8]">
              <ArrowLeftRight size={14} /> Purchase &amp; Sales Management
            </span>
            <h2 className="mt-3 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
              Complete Inward-to-Outward Traceability
            </h2>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
            <MotionReveal className="rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF] p-7">
              <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
                Purchase Flow (Inward)
              </p>
              <div className="mt-5 space-y-3">
                {[
                  "Smart PO generation from low stock & pending orders",
                  "CSV/PDF supplier bill import to eliminate typing errors",
                  "Batch, PTR, PTS, MRP & free-qty verification",
                  "Instant payable ledger & debit note adjustment",
                ].map((step, i) => (
                  <div
                    key={step}
                    className="flex items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-[#E3EEFB]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] text-xs font-extrabold text-[#1565D8]">
                      {i + 1}
                    </span>
                    <p className="text-[13.5px] font-semibold text-[#1E3354]">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </MotionReveal>

            <div className="hidden items-center justify-center lg:flex">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0A2453] text-white shadow-lg">
                <ArrowLeftRight size={20} />
              </span>
            </div>

            <MotionReveal
              delay={0.08}
              className="rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF] p-7"
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#13A65E]">
                Sales Flow (Outward)
              </p>
              <div className="mt-5 space-y-3">
                {[
                  "Bulk party order capture with live credit check",
                  "Challan, packing list & GST e-invoice generation",
                  "Route delivery dispatch & transporter LR tracking",
                  "Sales return intake with credit note settlement",
                ].map((step, i) => (
                  <div
                    key={step}
                    className="flex items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-[#E3EEFB]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E4F8EE] text-xs font-extrabold text-[#0F5F35]">
                      {i + 1}
                    </span>
                    <p className="text-[13.5px] font-semibold text-[#1E3354]">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* 6. Wholesale Inventory (Godown Rack & Unit Conversion) */}
      <section className="border-y border-[#E3EEFB] bg-[#0A2453] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <MotionReveal>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#93C5FD]">
                <Layers size={14} /> Wholesale Inventory
              </span>
              <h2 className="mt-3 text-[1.85rem] font-extrabold leading-[1.15] sm:text-[2.3rem]">
                Structured Godown Storage From Case to Strip
              </h2>
              <p className="mt-3.5 text-[15px] leading-[1.68] text-sky-100/82">
                Track massive warehouse volumes effortlessly across cold-chain zones, shipper cartons, inner boxes, and loose strips — with accurate batch-level stock valuation at all times.
              </p>
            </MotionReveal>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  icon: PackageOpen,
                  title: "Multi-Unit Conversion",
                  desc: "Buy in shipper cases, bill in boxes or strips automatically with zero rounding drift.",
                },
                {
                  icon: MapPin,
                  title: "Rack & Bin Mapping",
                  desc: "Guide warehouse pickers straight to aisle, rack, and cold-storage shelves.",
                },
                {
                  icon: Scale,
                  title: "Live Stock Valuation",
                  desc: "Real-time godown worth calculated on PTS/PTR, batch cost, and MRP basis.",
                },
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <MotionReveal key={card.title} delay={i * 0.06}>
                    <div className="h-full rounded-2xl border border-white/15 bg-white/8 p-5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1565D8] text-white">
                        <Icon size={19} />
                      </span>
                      <h3 className="mt-4 text-[15.5px] font-extrabold text-white">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-[1.55] text-sky-100/80">
                        {card.desc}
                      </p>
                    </div>
                  </MotionReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Outstanding Ledger (Interactive Aging Filter Table) */}
      <section
        id="outstanding-ledger"
        className="bg-[#F8FBFF] py-16 sm:py-22"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-[640px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1 text-[12.5px] font-bold text-amber-800 ring-1 ring-amber-200">
                <Wallet size={14} /> Outstanding Ledger
              </span>
              <h2 className="mt-3 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
                Tight Credit Control Across Every Retail Account
              </h2>
            </div>
            <p className="max-w-[380px] text-[14.5px] leading-[1.6] text-[#455A79]">
              Spot overdue bills instantly, block dispatches above approved limits, and share clean PDF account statements with a single click.
            </p>
          </MotionReveal>

          <WholesaleLedgerTable />
        </div>
      </section>

      {/* 8. Distribution Reports */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="max-w-[640px]">
            <p className="text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
              Distribution Reports
            </p>
            <h2 className="mt-2 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
              Actionable Analytics for Territory &amp; Margin Growth
            </h2>
          </MotionReveal>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: BarChart4,
                title: "Area & Beat Sales",
                desc: "Compare territory revenue, order frequency, and salesman targets monthly.",
              },
              {
                icon: Building2,
                title: "Company-Wise Sales",
                desc: "Evaluate manufacturer margins, scheme returns, and primary-to-secondary velocity.",
              },
              {
                icon: FileText,
                title: "GST & E-Way Summary",
                desc: "GSTR-1, GSTR-2A match helpers, HSN totals, and e-invoice audit logs.",
              },
              {
                icon: ClipboardCheck,
                title: "Collection & Aging Sheet",
                desc: "Daily cheque clearing tracker, pending bills, and salesman recovery lists.",
              },
            ].map((rep, i) => {
              const Icon = rep.icon;
              return (
                <MotionReveal key={rep.title} delay={i * 0.05}>
                  <div className="h-full rounded-2xl border border-[#DCE8F8] bg-[#F9FCFF] p-6 transition hover:border-[#0A2453]/40 hover:bg-white">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A2453] text-white">
                      <Icon size={18} />
                    </span>
                    <h3 className="mt-4 text-[16px] font-extrabold text-[#0A2453]">
                      {rep.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.6] text-[#455A79]">
                      {rep.desc}
                    </p>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Benefits */}
      <section className="border-y border-[#E3EEFB] bg-[#F4F9FF] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="mx-auto max-w-[660px] text-center">
            <p className="text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
              Wholesale Benefits
            </p>
            <h2 className="mt-2 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
              Built to Accelerate Cash Flow &amp; Dispatch Speed
            </h2>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                stat: "45%",
                title: "Faster Recovery Cycles",
                desc: "Aging alerts and structured follow-up lists shorten overdue collection windows.",
              },
              {
                stat: "Zero",
                title: "Scheme Calculation Errors",
                desc: "Automated free-quantity and discount slabs protect wholesale margins on every bill.",
              },
              {
                stat: "2x",
                title: "Faster Dispatch Turnaround",
                desc: "Rack-sorted pick lists let warehouse teams clear morning orders ahead of route cutoffs.",
              },
            ].map((b, i) => (
              <MotionReveal key={b.title} delay={i * 0.06}>
                <div className="h-full rounded-3xl border border-[#DCE8F8] bg-white p-7 text-center">
                  <p className="text-[2.5rem] font-extrabold tracking-[-0.03em] text-[#1565D8]">
                    {b.stat}
                  </p>
                  <h3 className="mt-2 text-[1.1rem] font-extrabold text-[#0A2453]">
                    {b.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.6] text-[#455A79]">
                    {b.desc}
                  </p>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. CTA */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-7 rounded-[28px] bg-[#071E46] p-8 text-white shadow-[0_24px_54px_-24px_rgba(7,30,70,0.55)] sm:p-12 md:flex-row md:items-center">
            <div className="max-w-[600px]">
              <span className="inline-flex rounded-full bg-amber-400/20 px-3.5 py-1 text-[12px] font-bold text-amber-300">
                Wholesale Distribution Suite
              </span>
              <h2 className="mt-3 text-[1.75rem] font-extrabold leading-[1.18] sm:text-[2.25rem]">
                Ready to Modernize Your B2B Pharma Dispatch?
              </h2>
              <p className="mt-2.5 text-[15px] text-sky-100/82">
                Talk with our distribution specialists to migrate your party ledgers, rate slabs, and godown inventory cleanly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14.5px] font-extrabold text-[#0A2453] transition hover:bg-[#EFF6FF]"
              >
                Request Wholesale Demo <ArrowRight size={16} />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-[14px] font-bold text-white transition hover:bg-white/20"
              >
                Compare Plans
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
