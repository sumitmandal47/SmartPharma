"use client";

import { motion } from "framer-motion";
import { Info, Plug } from "lucide-react";
import { INTEGRATIONS_INCLUDED } from "./pricingData";

export default function IntegrationsIncluded() {
  return (
    <section
      id="integrations"
      className="border-t border-[#E3EEFB] bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="section-rule text-[13.5px] font-bold text-[#0A2453]">
            Built-In Capabilities
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.2rem]">
            Integrations Included
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.6] text-[#455A79]">
            Official built-in capabilities supported directly inside Smart Pharma
            Network — no third-party surprise setup fees or unverified connectors.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {INTEGRATIONS_INCLUDED.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.35, delay: idx * 0.04, ease: "easeOut" }}
                className="flex flex-col rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF] p-6 transition hover:border-[#A8C9F6] hover:bg-white hover:shadow-[0_14px_30px_-20px_rgba(21,101,216,0.28)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#1565D8] shadow-xs ring-1 ring-[#DCE8F8]">
                    <Icon size={20} strokeWidth={2.1} />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1565D8]">
                    <Plug size={11} />
                    {item.category}
                  </span>
                </div>

                <h3 className="mt-4 text-[16px] font-extrabold text-[#0A2453]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[#455A79]">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-7 flex items-start gap-2.5 rounded-2xl border border-[#DCE8F8] bg-[#F4F9FF] px-5 py-3.5 text-[12.5px] leading-[1.55] text-[#455A79]">
          <Info size={16} className="mt-0.5 shrink-0 text-[#1565D8]" />
          <p>
            Only built-in capabilities officially supported in Smart Pharma Network
            are listed here. External third-party automation items such as automated
            WhatsApp reminders and accounting/ERP connectors are on our product roadmap
            and are not shown as active integrations.
          </p>
        </div>
      </div>
    </section>
  );
}
