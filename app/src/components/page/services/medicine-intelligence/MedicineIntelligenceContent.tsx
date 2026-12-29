import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  MapPin,
  Pill,
  Repeat,
  Search,
  Sparkles,
} from "lucide-react";
import ServiceBreadcrumbs from "../ServiceBreadcrumbs";
import MotionReveal from "../MotionReveal";
import MedicineIntelInteractive from "./MedicineIntelInteractive";

export default function MedicineIntelligenceContent() {
  return (
    <>
      {/* 1. Medicine Intelligence Hero (Clinical Ice-Teal / Mint Gradient) */}
      <section className="relative overflow-hidden border-b border-[#CFE7DB] bg-gradient-to-br from-[#ECFBF3] via-[#F5FBFF] to-[#E7F2FF] pb-16 pt-8 sm:pb-22 sm:pt-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-20 h-[340px] w-[340px] rounded-full bg-[#13A65E]/12 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <ServiceBreadcrumbs
            items={[
              { label: "Services", href: "/services" },
              { label: "Medicine Intelligence" },
            ]}
          />

          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#D9F6E6] px-4 py-1.5 text-[12.5px] font-bold text-[#0F5F35]">
                <Pill size={14} /> Medicine Data &amp; Discovery Engine
              </span>
              <h1 className="mt-5 text-[2.25rem] font-extrabold leading-[1.09] tracking-[-0.03em] text-[#0A2453] sm:text-[3.1rem] lg:text-[3.45rem]">
                Every Formula, Alternative &amp; Stockist — One Search Away
              </h1>
              <p className="mt-4 max-w-[600px] text-[16px] leading-[1.68] text-[#3E5575]">
                Empower your pharmacy counter with structured medicine intelligence. Instantly inspect exact salt compositions, recommend verified same-formula alternatives, check monograph details, and discover nearby suppliers carrying urgent stock.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#medicine-search"
                  className="inline-flex items-center gap-2 rounded-full bg-[#13A65E] px-7 py-3.5 text-[14.5px] font-bold text-white shadow-[0_12px_28px_-12px_rgba(19,166,94,0.6)] transition hover:bg-[#0E874B]"
                >
                  <Search size={16} /> Try Live Search
                </a>
                <a
                  href="#nearby-suppliers"
                  className="inline-flex items-center gap-2 rounded-full border border-[#BFE0D0] bg-white px-6 py-3.5 text-[14.5px] font-bold text-[#0A2453] transition hover:border-[#13A65E] hover:text-[#0F5F35]"
                >
                  Explore Supplier Map
                </a>
              </div>
            </div>

            {/* Intelligence Highlights Card */}
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  icon: Search,
                  title: "Instant Lookup",
                  desc: "By brand, salt molecule or manufacturer name.",
                  value: "Sub-second",
                },
                {
                  icon: FlaskConical,
                  title: "Salt Accuracy",
                  desc: "Structured dosage strengths & therapeutic classes.",
                  value: "100% Indexed",
                },
                {
                  icon: Repeat,
                  title: "Alternatives",
                  desc: "Verified identical-formula substitutes at checkout.",
                  value: "Zero Lost Rx",
                },
                {
                  icon: MapPin,
                  title: "Stockist Map",
                  desc: "Local authorized distributors & open dealers.",
                  value: "5 km Radius",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-3xl border border-[#DCE8F8] bg-white/90 p-5 shadow-[0_16px_38px_-24px_rgba(10,36,83,0.18)] backdrop-blur-sm"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFBF3] text-[#13A65E]">
                      <Icon size={19} />
                    </span>
                    <p className="mt-3 text-[1.15rem] font-extrabold text-[#0A2453]">
                      {item.value}
                    </p>
                    <p className="text-[13px] font-extrabold text-[#1565D8]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[12px] leading-[1.45] text-[#526582]">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Search, Composition, Salts, Alternatives, Details, Manufacturers & Stockist Map */}
      <MedicineIntelInteractive />

      {/* 10. Benefits */}
      <section className="border-t border-[#E3EEFB] bg-[#F4F9FF] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <MotionReveal className="mx-auto max-w-[660px] text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9F6E6] px-3.5 py-1 text-[12.5px] font-bold text-[#0F5F35]">
              <Sparkles size={14} /> Intelligence Benefits
            </span>
            <h2 className="mt-3 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
              Smarter Decisions at Every Prescription Counter
            </h2>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Save prescriptions when an exact requested brand is unavailable",
              "Eliminate manual searching across bulky print indexes or web tabs",
              "Give junior staff reliable molecule & storage guidance instantly",
              "Source emergency short-supply medicines faster via nearby stockists",
              "Improve customer trust with transparent composition explanations",
              "Connect seamlessly with Retail POS billing & Wholesale ordering",
            ].map((benefit, idx) => (
              <MotionReveal key={benefit} delay={idx * 0.04}>
                <div className="flex h-full items-start gap-3.5 rounded-2xl border border-[#DCE8F8] bg-white p-5">
                  <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0 text-[#13A65E]"
                  />
                  <p className="text-[14px] font-bold leading-[1.5] text-[#0A2453]">
                    {benefit}
                  </p>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 11. CTA */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-7 rounded-[28px] bg-gradient-to-r from-[#0F5F35] via-[#12834A] to-[#0A2453] p-8 text-white shadow-[0_24px_54px_-24px_rgba(19,166,94,0.45)] sm:p-12 md:flex-row md:items-center">
            <div className="max-w-[600px]">
              <span className="inline-flex rounded-full bg-white/15 px-3.5 py-1 text-[12px] font-bold text-emerald-100">
                Medicine Intelligence Access
              </span>
              <h2 className="mt-3 text-[1.75rem] font-extrabold leading-[1.18] sm:text-[2.25rem]">
                Bring Formula &amp; Supplier Intelligence to Your Store
              </h2>
              <p className="mt-2.5 text-[15px] text-emerald-50/88">
                Request a guided walkthrough of our medicine database, substitute matching workflow, and regional stockist network.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14.5px] font-extrabold text-[#0A2453] transition hover:bg-[#ECFBF3]"
              >
                Request Free Demo <ArrowRight size={16} />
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
      </section>
    </>
  );
}
