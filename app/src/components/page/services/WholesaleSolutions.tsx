import { CheckCircle2, Truck } from "lucide-react";

export default function WholesaleSolutions() {
  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
          <div className="order-2 rounded-3xl border border-[#CFE2FA] bg-gradient-to-br from-[#EEF5FF] to-white p-7 lg:order-1">
            <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#1565D8]">
              Distribution Lifecycle
            </p>
            <div className="mt-4 space-y-3">
              {[
                { label: "Bulk Order Capture", note: "Party-specific slabs & free schemes" },
                { label: "Credit Control Gate", note: "Automatic outstanding limit validation" },
                { label: "Batch Picking & Dispatch", note: "Challans, GST bills & return tracking" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-2xl bg-white p-4 ring-1 ring-[#DCE8F8]">
                  <div>
                    <p className="text-[14px] font-extrabold text-[#0A2453]">{item.label}</p>
                    <p className="text-[12.5px] text-[#526582]">{item.note}</p>
                  </div>
                  <CheckCircle2 size={19} className="shrink-0 text-[#1565D8]" />
                </div>
              ))}
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A2453] text-white">
              <Truck size={23} />
            </span>
            <h2 className="mt-4 text-[1.75rem] font-extrabold text-[#0A2453] sm:text-[2.1rem]">
              Wholesale Distribution Solutions
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#455A79]">
              Streamline high-volume B2B supply with structured rate slabs, free-quantity schemes, credit discipline, and transparent dispatch reconciliation.
            </p>
            <ul className="mt-5 space-y-2.5">
              {[
                "Automated party-wise discounts and trade scheme setup",
                "Clear credit aging & overdue follow-up visibility",
                "Seamless handling of sales returns and debit/credit notes",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-[14px] font-medium text-[#1E3354]">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#13A65E]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
