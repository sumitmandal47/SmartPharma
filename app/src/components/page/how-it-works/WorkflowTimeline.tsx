"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { PHASE_COLORS, WORKFLOW_STAGES } from "./workflowData";

export default function WorkflowTimeline() {
  return (
    <section className="py-14 sm:py-20">
      <div className="relative mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-1/2 hidden w-0.5 -translate-x-1/2 bg-gradient-to-b from-[#CFE2FA] via-[#1565D8]/40 to-[#CFE2FA] lg:block"
        />

        <div className="space-y-10 lg:space-y-14">
          {WORKFLOW_STAGES.map((stage, index) => {
            const Icon = stage.icon;
            const isRight = index % 2 === 1;
            return (
              <motion.article
                key={stage.id}
                id={stage.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.4 }}
                className="relative grid scroll-mt-[100px] grid-cols-1 gap-6 lg:grid-cols-2 lg:items-center lg:gap-14"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#1565D8] text-xs font-extrabold text-white ring-4 ring-white shadow-md lg:flex"
                >
                  {stage.num}
                </span>

                <div className={isRight ? "lg:order-2 lg:pl-6" : "lg:pr-6"}>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.05em] ${PHASE_COLORS[stage.phase]}`}>
                      {stage.phase}
                    </span>
                    <span className="text-xs font-extrabold text-[#526582] lg:hidden">Step {stage.num}</span>
                  </div>
                  <h2 className="mt-3 text-[1.55rem] font-extrabold leading-tight text-[#0A2453] sm:text-[1.8rem]">
                    {stage.title}
                  </h2>
                  <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#455A79]">{stage.summary}</p>
                </div>

                <div className={`rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF] p-6 shadow-[0_12px_30px_-22px_rgba(10,36,83,0.18)] ${isRight ? "lg:order-1 lg:mr-6" : "lg:ml-6"}`}>
                  <div className="flex items-center justify-between border-b border-[#E3EEFB] pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1565D8] ring-1 ring-[#DCE8F8]">
                        <Icon size={18} />
                      </span>
                      <span className="text-[13px] font-extrabold text-[#0A2453]">Key Actions</span>
                    </div>
                    <span className="rounded-full bg-[#C6F1D6] px-2.5 py-0.5 text-[11px] font-bold text-[#0F5F35]">
                      {stage.output}
                    </span>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {stage.steps.map((step) => (
                      <li key={step} className="flex items-start gap-2.5 text-[13.5px] font-medium text-[#1E3354]">
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#1565D8]" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
