import { Compass, Layers, Sparkles, Target } from "lucide-react";

const DIGITIZATION_STEPS = [
  { step: "1", title: "Audit Current Flow", desc: "Identify counter bottlenecks, GST gaps, and multi-branch blind spots.", icon: Compass },
  { step: "2", title: "Unify the Foundation", desc: "Structure companies, branches, warehouses, and user permissions cleanly.", icon: Layers },
  { step: "3", title: "Enable Intelligence", desc: "Connect salt compositions, substitutes, and nearby dealer availability.", icon: Sparkles },
  { step: "4", title: "Measure & Scale", desc: "Use live margin, stock-turn, and aging reports to grow confidently.", icon: Target },
] as const;

export default function DigitizationApproach() {
  return (
    <section className="bg-[#F8FBFF] py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[660px] text-center">
          <p className="section-rule text-[14px] font-bold text-[#0A2453]">Our Approach</p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.2rem]">
            Practical Pharma Digitization, Step by Step
          </h2>
        </div>
        <div className="mt-11 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DIGITIZATION_STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.step} className="rounded-2xl border border-[#DCE8F8] bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8]">
                    <Icon size={20} />
                  </span>
                  <span className="text-xl font-extrabold text-[#CFE2FA]">0{s.step}</span>
                </div>
                <h3 className="mt-4 text-[16px] font-extrabold text-[#0A2453]">{s.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#455A79]">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
