"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Headphones,
  Layers,
  Pill,
  Rocket,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  type LucideIcon,
} from "lucide-react";

interface ServiceItem {
  id: string;
  title: string;
  badge?: string;
  description: string;
  icon: LucideIcon;
  highlights: readonly string[];
  ctaLabel: string;
  ctaHref: string;
}

const SERVICES: readonly ServiceItem[] = [
  {
    id: "retail",
    title: "Retail Management",
    description:
      "Streamline daily pharmacy counters with fast GST billing, batch tracking, expiry alerts, and automated reorder reminders.",
    icon: ShoppingCart,
    highlights: [
      "Fast POS billing & digital GST invoices",
      "Real-time batch, MRP & expiry monitoring",
      "Customer history & quick repeat orders",
    ],
    ctaLabel: "Explore Features",
    ctaHref: "/features",
  },
  {
    id: "wholesale",
    title: "Wholesale Distribution",
    description:
      "Manage bulk purchase orders, schemes, distributor ledgers, and dispatch workflows from a single unified system.",
    icon: Truck,
    highlights: [
      "Bulk order processing & rate slabs",
      "Automated distributor & party ledgers",
      "Credit tracking & payment reminders",
    ],
    ctaLabel: "View Pricing",
    ctaHref: "/pricing",
  },
  {
    id: "multi-branch",
    title: "Multi-Branch ERP",
    badge: "Enterprise Ready",
    description:
      "Connect multiple companies, warehouses, and retail branches centrally with strict data isolation and live sync.",
    icon: Store,
    highlights: [
      "Unlimited branches & companies",
      "Centralized inventory & stock transfers",
      "Role-based staff access controls",
    ],
    ctaLabel: "Contact Sales",
    ctaHref: "/contact",
  },
  {
    id: "medicine-intelligence",
    title: "Medicine Intelligence",
    badge: "Our USP",
    description:
      "Look up exact salt formulas, dosage details, trusted alternatives, and nearby stockists in seconds.",
    icon: Pill,
    highlights: [
      "86K+ indexed medicines & salt formulas",
      "Verified alternative brand suggestions",
      "Nearby stockist & dealer availability",
    ],
    ctaLabel: "Try Live Search",
    ctaHref: "/features",
  },
  {
    id: "onboarding",
    title: "Onboarding & Data Migration",
    description:
      "Move smoothly from spreadsheets or legacy billing software with guided remote setup and catalog import.",
    icon: Rocket,
    highlights: [
      "Assisted inventory & party import",
      "GST template & branch configuration",
      "Hands-on team walkthrough sessions",
    ],
    ctaLabel: "Request Onboarding",
    ctaHref: "/contact",
  },
  {
    id: "support",
    title: "24/7 Cloud & Support",
    description:
      "Keep every counter running reliably with secure cloud backups, 99.9% uptime, and responsive pharma specialists.",
    icon: Headphones,
    highlights: [
      "Automatic encrypted cloud backups",
      "Priority phone, WhatsApp & email help",
      "Continuous product updates included",
    ],
    ctaLabel: "Talk to Support",
    ctaHref: "/contact",
  },
];

const DELIVERY_STEPS = [
  {
    step: "01",
    title: "Discovery & Setup",
    description:
      "We map your retail counters, wholesale flow, and branch structure to configure your workspace.",
    icon: Layers,
  },
  {
    step: "02",
    title: "Migration & Training",
    description:
      "Import your existing stock, configure GST invoices, and train pharmacists in a single session.",
    icon: Rocket,
  },
  {
    step: "03",
    title: "Go Live & Scale",
    description:
      "Operate with real-time medicine intelligence, automated alerts, and ongoing cloud support.",
    icon: ShieldCheck,
  },
] as const;

export default function Services() {
  return (
    <section
      id="services"
      className="relative overflow-x-clip bg-gradient-to-b from-[#F4F9FF] via-white to-[#F8FBFF] py-16 sm:py-20 lg:py-24"
    >
      {/* Subtle decorative radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[360px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(21,101,216,0.08)_0%,rgba(21,101,216,0)_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mx-auto max-w-[700px] text-center"
        >
          <p className="section-rule text-[14px] font-bold tracking-[0.01em] text-[#0A2453]">
            Our Services
          </p>
          <h1 className="mt-2.5 text-[2rem] font-extrabold leading-[1.14] tracking-[-0.03em] text-[#0A2453] sm:text-[2.65rem]">
            Complete Solutions for Every Pharma Workflow
          </h1>
          <p className="mt-3.5 text-[15px] font-medium leading-[1.6] text-[#455A79] sm:text-[16px]">
            From fast retail billing and wholesale distribution to multi-branch
            ERP and guided onboarding — Smart Pharma Network powers every stage
            of your business.
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.article
                key={service.id}
                id={service.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.42,
                  delay: Math.min(index * 0.06, 0.3),
                  ease: "easeOut",
                }}
                className={`group relative flex flex-col rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#9EC4F6] hover:bg-white hover:shadow-[0_18px_36px_-18px_rgba(21,101,216,0.26)] sm:p-7 ${
                  service.badge === "Our USP"
                    ? "border-[#CFE2FA] bg-gradient-to-br from-[#F4F9FF] to-[#EBF3FE]"
                    : "border-[#DCE8F8] bg-white shadow-[0_10px_28px_-20px_rgba(10,36,83,0.16)]"
                }`}
              >
                {service.badge && (
                  <span
                    className={`absolute -top-2.5 right-5 inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-bold tracking-[0.01em] text-white shadow-sm ${
                      service.badge === "Our USP"
                        ? "bg-[#13A65E] shadow-[0_4px_10px_-3px_rgba(19,166,94,0.55)]"
                        : "bg-[#1565D8] shadow-[0_4px_10px_-3px_rgba(21,101,216,0.45)]"
                    }`}
                  >
                    {service.badge}
                  </span>
                )}

                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8] ring-1 ring-[#DCE8F8] transition-all duration-300 group-hover:bg-[#1565D8] group-hover:text-white group-hover:ring-[#1565D8]">
                  <Icon size={24} strokeWidth={2.15} />
                </span>

                <h2 className="mt-5 text-[18px] font-extrabold leading-snug text-[#0A2453]">
                  {service.title}
                </h2>
                <p className="mt-2 text-[14px] leading-[1.58] text-[#455A79]">
                  {service.description}
                </p>

                <ul className="mt-5 flex-1 space-y-2.5">
                  {service.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-[13.5px] font-medium text-[#304769]"
                    >
                      <CheckCircle2
                        size={16}
                        className="mt-0.5 shrink-0 text-[#13A65E]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={service.ctaHref}
                  className="group/link mt-6 inline-flex w-fit items-center gap-1.5 text-[13.5px] font-bold text-[#1565D8] transition-colors hover:text-[#0E56C9]"
                >
                  {service.ctaLabel}
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover/link:translate-x-0.5"
                  />
                </Link>
              </motion.article>
            );
          })}
        </div>

        {/* How We Deliver Process Band */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.48, ease: "easeOut" }}
          className="mt-14 overflow-hidden rounded-3xl border border-[#1565D8]/35 bg-gradient-to-br from-[#0A2453] via-[#0B2D69] to-[#12499E] p-7 text-white shadow-[0_24px_56px_-24px_rgba(6,26,61,0.58)] sm:p-10"
        >
          <div className="mx-auto max-w-[620px] text-center">
            <span className="inline-flex items-center rounded-full bg-white/14 px-3.5 py-1 text-[12px] font-bold tracking-[0.02em] text-sky-100 ring-1 ring-white/15">
              Simple Onboarding Process
            </span>
            <h2 className="mt-3.5 text-[1.6rem] font-extrabold leading-[1.2] tracking-[-0.02em] sm:text-[2rem]">
              Get Your Pharma Network Running in Days
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
            {DELIVERY_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/12 bg-white/8 p-5 backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/14 text-[#93C5FD]">
                      <Icon size={20} strokeWidth={2.1} />
                    </span>
                    <span className="text-[13px] font-extrabold tracking-[0.08em] text-sky-200/70">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[16px] font-extrabold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-sky-100/80">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
