import { ArrowRight } from "lucide-react";

const ARCH_STAGES = [
  { title: "Foundation", items: ["Registration", "Companies", "Branches"] },
  { title: "Stock Core", items: ["Medicine DB", "Batch Inventory", "Purchases"] },
  { title: "Transactions", items: ["Retail POS", "Wholesale B2B", "Dealer Network"] },
  { title: "Intelligence", items: ["GST Exports", "Expiry Alerts", "Margin Reports"] },
] as const;

export default function WorkflowArchitecture() {
  return (
    <section className="border-y border-[#E3EEFB] bg-[#F4F9FF] py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[660px] text-center">
          <p className="section-rule text-[14px] font-bold text-[#0A2453]">Complete Architecture</p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold text-[#0A2453] sm:text-[2.2rem]">
            How Every Module Connects in Real Time
          </h2>
        </div>

        <div className="mt-10 rounded-3xl border border-[#CFE2FA] bg-white p-6 shadow-sm sm:p-9">
          <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
            {ARCH_STAGES.map((col, idx) => (
              <div key={col.title} className="contents">
                <div className={`rounded-2xl border p-5 ${idx === 2 ? "border-[#1565D8] bg-[#EEF5FF]" : "border-[#DCE8F8] bg-[#F8FBFF]"}`}>
                  <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#1565D8]">Stage {idx + 1}</p>
                  <h3 className="mt-1 text-[16px] font-extrabold text-[#0A2453]">{col.title}</h3>
                  <div className="mt-3 space-y-2">
                    {col.items.map((item) => (
                      <div key={item} className="rounded-xl bg-white px-3 py-2 text-[12.5px] font-semibold text-[#1E3354] ring-1 ring-[#DCE8F8]">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
                {idx < 3 && <ArrowRight size={22} className="mx-auto rotate-90 text-[#1565D8] md:rotate-0" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
