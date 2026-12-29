import { CheckCircle2 } from "lucide-react";

const ROADMAP = [
  {
    horizon: "Now",
    status: "Available",
    title: "Core Cloud Platform & Intelligence",
    items: [
      "Multi-company & multi-branch architecture",
      "Retail POS & wholesale order management",
      "Smart medicine search, salt formulas & alternatives",
      "Nearby stockist & dealer network discovery",
    ],
  },
  {
    horizon: "Next",
    status: "In Progress",
    title: "Deeper Automation & Partner Integrations",
    items: [
      "Automated WhatsApp reorder & payment reminders",
      "Expanded distributor catalog synchronization",
      "Enhanced margin & dead-stock forecasting widgets",
    ],
  },
  {
    horizon: "Later",
    status: "Planned",
    title: "Connected Pharma Ecosystem",
    items: [
      "Digital B2B restocking requests between retailers & stockists",
      "Mobile companion views for on-the-go owner approvals",
      "Accounting & ERP connector marketplace",
    ],
  },
] as const;

export default function FutureRoadmap() {
  return (
    <section className="border-t border-[#E3EEFB] bg-gradient-to-b from-[#F4F9FF] to-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[640px] text-center">
          <p className="section-rule text-[14px] font-bold text-[#0A2453]">Future Roadmap</p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.2rem]">
            Where Smart Pharma Network Is Heading
          </h2>
        </div>

        <div className="mt-11 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {ROADMAP.map((col, idx) => (
            <div
              key={col.horizon}
              className={`rounded-3xl border p-7 ${
                idx === 0
                  ? "border-[#1565D8] bg-white shadow-[0_18px_40px_-22px_rgba(21,101,216,0.28)]"
                  : "border-[#DCE8F8] bg-white/80"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[1.4rem] font-extrabold text-[#0A2453]">{col.horizon}</span>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    idx === 0
                      ? "bg-[#C6F1D6] text-[#0F5F35]"
                      : idx === 1
                      ? "bg-[#E7F1FD] text-[#1565D8]"
                      : "bg-[#F1F5F9] text-[#475569]"
                  }`}
                >
                  {col.status}
                </span>
              </div>
              <h3 className="mt-4 text-[16.5px] font-extrabold text-[#0A2453]">{col.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {col.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13.5px] text-[#455A79]">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#1565D8]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
