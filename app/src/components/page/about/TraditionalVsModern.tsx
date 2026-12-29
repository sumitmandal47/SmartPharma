import { CheckCircle2, XCircle } from "lucide-react";

const TRADITIONAL_VS_SMART = [
  {
    problem: "Paper registers & disconnected spreadsheets for daily billing",
    modern: "Instant cloud GST billing accessible from every authorized terminal",
  },
  {
    problem: "Discovering expired batches only during manual shelf audits",
    modern: "Automated batch-level tracking with proactive near-expiry alerts",
  },
  {
    problem: "Calling multiple dealers manually when a brand is out of stock",
    modern: "Built-in salt-formula alternatives and nearby stockist discovery",
  },
  {
    problem: "Separate software silos for each retail outlet or wholesale unit",
    modern: "Multi-company isolation with one unified owner dashboard",
  },
  {
    problem: "Delayed end-of-month profit, GST, and outstanding balance reviews",
    modern: "Live sales, margin, party ledger, and tax reports on demand",
  },
] as const;

export default function TraditionalVsModern() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[660px]">
          <p className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
            Traditional vs Modern
          </p>
          <h2 className="mt-2 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.2rem]">
            Solving Everyday Problems in Traditional Pharma Operations
          </h2>
        </div>

        <div className="mt-9 overflow-hidden rounded-3xl border border-[#DCE8F8]">
          <div className="hidden grid-cols-2 bg-[#0A2453] px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.06em] text-white md:grid">
            <span>Traditional Bottleneck</span>
            <span>With Smart Pharma Network</span>
          </div>
          <div className="divide-y divide-[#E3EEFB] bg-white">
            {TRADITIONAL_VS_SMART.map((row) => (
              <div key={row.problem} className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2 md:gap-8 md:px-6">
                <div className="flex items-start gap-2.5 text-[14px] text-[#526582]">
                  <XCircle size={18} className="mt-0.5 shrink-0 text-[#DC4C4C]" />
                  <span>{row.problem}</span>
                </div>
                <div className="flex items-start gap-2.5 text-[14px] font-semibold text-[#0A2453]">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#13A65E]" />
                  <span>{row.modern}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
