"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import type { FeatureDetail } from "./featuresData";

interface FeatureModuleSectionProps {
  feature: FeatureDetail;
  index: number;
}

export default function FeatureModuleSection({ feature, index }: FeatureModuleSectionProps) {
  const Icon = feature.icon;
  const reversed = index % 2 === 1;

  return (
    <motion.article
      id={feature.id}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.4 }}
      className="grid scroll-mt-[140px] grid-cols-1 gap-8 py-12 lg:grid-cols-2 lg:items-center lg:gap-14"
    >
      <div className={reversed ? "lg:order-2" : ""}>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8] ring-1 ring-[#DCE8F8]">
            <Icon size={22} strokeWidth={2.15} />
          </span>
          <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#526582]">
            Module {String(index + 1).padStart(2, "0")}
          </span>
          {feature.badge && (
            <span className="rounded-full bg-[#C6F1D6] px-2.5 py-0.5 text-[11px] font-bold text-[#0F5F35]">
              {feature.badge}
            </span>
          )}
        </div>

        <h2 className="mt-4 text-[1.6rem] font-extrabold leading-tight tracking-[-0.02em] text-[#0A2453] sm:text-[1.9rem]">
          {feature.title}
        </h2>
        <p className="mt-3 text-[15px] leading-[1.65] text-[#455A79]">{feature.summary}</p>

        <ul className="mt-5 space-y-2.5">
          {feature.benefits.map((b) => (
            <li key={b} className="flex items-start gap-2.5 text-[14px] font-medium text-[#1E3354]">
              <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#13A65E]" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>

      <div
        className={`rounded-3xl border border-[#DCE8F8] bg-gradient-to-br from-[#F6FAFF] to-[#EDF4FE] p-6 sm:p-8 ${
          reversed ? "lg:order-1" : ""
        }`}
      >
        {feature.visual}
      </div>
    </motion.article>
  );
}
