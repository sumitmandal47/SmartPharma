"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Building2,
  MapPin,
  Pill,
  Search,
  ShoppingCart,
  Store,
  Truck,
} from "lucide-react";

const features = [
  {
    title: "Multi-Company Management",
    description:
      "Create multiple pharma companies with complete data separation.",
    icon: Building2,
    usp: false,
  },
  {
    title: "Multi-Branch Management",
    description: "Manage unlimited branches across different locations.",
    icon: Store,
    usp: false,
  },
  {
    title: "Retail Sales Management",
    description: "Fast & easy billing for medical stores.",
    icon: ShoppingCart,
    usp: false,
  },
  {
    title: "Wholesale Sales Management",
    description: "Handle bulk orders and manage distributors.",
    icon: Truck,
    usp: false,
  },
  {
    title: "Smart Medicine Search",
    description: "Find full formula, dosage & alternatives for any medicine.",
    icon: Search,
    usp: true,
  },
  {
    title: "Alternative Medicine Finder",
    description: "Discover suitable alternatives with complete details.",
    icon: Pill,
    usp: false,
  },
  {
    title: "Nearby Stockist & Dealer",
    description: "Find nearby stockists, dealers and wholesalers.",
    icon: MapPin,
    usp: true,
  },
  {
    title: "Business Analytics",
    description: "Get detailed reports & insights for smarter decisions.",
    icon: BarChart3,
    usp: false,
  },
];

export default function Features() {
  return (
    <section id="features" className="relative bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="text-center"
        >
          <p className="section-rule text-[14px] font-bold tracking-[0.01em] text-[#0A2453]">
            Our Powerful Features
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.25rem]">
            Everything You Need to Grow Your Pharma Business
          </h2>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(index * 0.05, 0.3),
                  ease: "easeOut",
                }}
                className={`group relative flex items-start gap-3.5 rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#9EC4F6] hover:bg-white hover:shadow-[0_16px_32px_-16px_rgba(21,101,216,0.28)] ${
                  feature.usp
                    ? "border-[#CFE2FA] bg-gradient-to-br from-[#F4F9FF] to-[#EBF3FE]"
                    : "border-[#E1ECFA] bg-gradient-to-br from-[#F9FCFF] to-[#F1F6FE]"
                }`}
              >
                {feature.usp && (
                  <span className="absolute -top-2.5 right-4 inline-flex items-center rounded-full bg-[#13A65E] px-2.5 py-0.5 text-[11px] font-bold tracking-[0.01em] text-white shadow-[0_4px_10px_-3px_rgba(19,166,94,0.55)]">
                    Our USP
                  </span>
                )}

                <span className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#1565D8] shadow-[0_6px_16px_-8px_rgba(21,101,216,0.35)] ring-1 ring-[#DCE8F8] transition-all duration-300 group-hover:bg-[#1565D8] group-hover:text-white group-hover:ring-[#1565D8]">
                  <Icon size={24} strokeWidth={2.15} />
                </span>

                <div className="min-w-0">
                  <h3 className="text-[15.5px] font-extrabold leading-[1.28] text-[#0A2453]">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.45] text-[#455A79]">
                    {feature.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
