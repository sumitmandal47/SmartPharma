import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Pill,
  ShoppingCart,
  Store,
  Truck,
} from "lucide-react";
import MotionReveal from "./MotionReveal";

const CORE_SERVICES = [
  {
    name: "Retail Management",
    description:
      "Fast POS billing & stock alerts designed for busy pharmacy counters, helping teams serve prescriptions quickly while preventing expiry losses.",
    href: "/services/retail-management",
    icon: ShoppingCart,
    badge: "Pharmacy Counters",
    accentBg: "bg-[#EEF5FF]",
    accentText: "text-[#1565D8]",
    accentBorder: "hover:border-[#1565D8]/45",
    buttonClass:
      "bg-[#1565D8] text-white hover:bg-[#0E56C9]",
    benefits: [
      "GST-ready POS billing with barcode & batch auto-pick",
      "Real-time low stock & 30/60/90-day expiry alerts",
      "Patient profiles, repeat refills & credit tracking",
      "Daily sales, margin & fast-mover counter reports",
    ],
  },
  {
    name: "Wholesale Distribution",
    description:
      "Bulk orders & distributor ledger built for high-volume B2B pharma supply, trade schemes, party-wise pricing slabs, and dispatch control.",
    href: "/services/wholesale-distribution",
    icon: Truck,
    badge: "B2B Distributors",
    accentBg: "bg-[#0A2453]",
    accentText: "text-white",
    accentBorder: "hover:border-[#0A2453]/45",
    buttonClass:
      "bg-[#0A2453] text-white hover:bg-[#143775]",
    benefits: [
      "Bulk order slabs with free-quantity trade schemes",
      "Party-wise outstanding ledger & credit limit gates",
      "Godown rack management & box-to-strip conversion",
      "Automated debit/credit notes & GST e-invoice reports",
    ],
  },
  {
    name: "Multi-Branch ERP",
    description:
      "Sync unlimited stores centrally with isolated legal entities, real-time stock transfers, consolidated purchasing, and role-based access control.",
    href: "/services/multi-branch-erp",
    icon: Store,
    badge: "Growing Chains",
    accentBg: "bg-[#E6F4FE]",
    accentText: "text-[#026AA2]",
    accentBorder: "hover:border-[#0284C7]/45",
    buttonClass:
      "bg-[#0284C7] text-white hover:bg-[#0369A1]",
    benefits: [
      "Central HQ visibility across unlimited branches",
      "4-stage inter-branch stock transfer workflow",
      "Granular employee roles & audit-logged permissions",
      "Branch-wise P&L, sales rankings & executive analytics",
    ],
  },
  {
    name: "Medicine Intelligence",
    description:
      "Formulas, alternatives & stockists powered by a structured medicine database so pharmacists never lose a prescription when a brand is out of stock.",
    href: "/services/medicine-intelligence",
    icon: Pill,
    badge: "Data & Network",
    accentBg: "bg-[#E4F8EE]",
    accentText: "text-[#0F5F35]",
    accentBorder: "hover:border-[#13A65E]/50",
    buttonClass:
      "bg-[#13A65E] text-white hover:bg-[#0E874B]",
    benefits: [
      "Instant search by brand, salt composition or company",
      "Verified same-formula alternative brand matching",
      "Detailed ingredient, storage & regulatory monographs",
      "Nearby stockist, dealer & supplier map discovery",
    ],
  },
] as const;

export default function CoreServicesOverview() {
  return (
    <section
      id="service-suite"
      className="border-b border-[#E3EEFB] bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <MotionReveal className="mx-auto max-w-[700px] text-center">
          <span className="section-rule text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
            Core Service Suite
          </span>
          <h2 className="mt-3 text-[1.9rem] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#0A2453] sm:text-[2.45rem]">
            Four Specialized Pillars for Modern Pharma Operations
          </h2>
          <p className="mt-3.5 text-[15.5px] leading-[1.65] text-[#455A79]">
            Choose the exact capability your pharmacy, distribution warehouse, or multi-branch network needs — every module runs independently or works together seamlessly.
          </p>
        </MotionReveal>

        <div className="mt-11 grid grid-cols-1 gap-6 md:grid-cols-2">
          {CORE_SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <MotionReveal
                key={service.href}
                delay={index * 0.06}
                className="h-full"
              >
                <article
                  className={`group flex h-full flex-col rounded-3xl border border-[#DCE8F8] bg-gradient-to-b from-white to-[#F9FCFF] p-7 shadow-[0_14px_38px_-26px_rgba(10,36,83,0.22)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(21,101,216,0.22)] sm:p-8 ${service.accentBorder}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl ${service.accentBg} ${service.accentText} shadow-sm transition-transform duration-300 group-hover:scale-105`}
                    >
                      <Icon size={25} />
                    </span>
                    <span className="rounded-full border border-[#DCE8F8] bg-white px-3.5 py-1 text-[12px] font-bold text-[#455A79]">
                      {service.badge}
                    </span>
                  </div>

                  <h3 className="mt-6 text-[1.45rem] font-extrabold tracking-[-0.02em] text-[#0A2453]">
                    {service.name}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#455A79]">
                    {service.description}
                  </p>

                  <div className="mt-6 border-t border-[#E6EFFA] pt-5">
                    <p className="text-[11.5px] font-extrabold uppercase tracking-[0.08em] text-[#526582]">
                      Key Benefits
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {service.benefits.map((benefit) => (
                        <li
                          key={benefit}
                          className="flex items-start gap-2.5 text-[13.5px] font-medium text-[#1E3354]"
                        >
                          <CheckCircle2
                            size={16}
                            className="mt-0.5 shrink-0 text-[#13A65E]"
                          />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-auto pt-7">
                    <Link
                      href={service.href}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-[14px] font-bold shadow-sm transition-all sm:w-auto ${service.buttonClass}`}
                    >
                      Learn More
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </article>
              </MotionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
