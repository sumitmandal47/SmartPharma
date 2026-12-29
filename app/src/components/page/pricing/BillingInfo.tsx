import { ShieldCheck } from "lucide-react";

const BILLING_POINTS = [
  { title: "Guided Trial", desc: "Explore workflows before committing to an annual agreement." },
  { title: "GST Invoicing", desc: "Formal subscription billing includes valid GST details." },
  { title: "Flexible Scaling", desc: "Upgrade tiers or add branches cleanly as business grows." },
  { title: "Transparent Renewal", desc: "No hidden surprise lock-ins; clear terms agreed upfront." },
] as const;

export default function BillingInfo() {
  return (
    <section className="bg-[#F4F9FF] py-14 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BILLING_POINTS.map((info) => (
            <div key={info.title} className="flex items-start gap-3">
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-[#13A65E]" />
              <div>
                <h3 className="text-[14.5px] font-extrabold text-[#0A2453]">{info.title}</h3>
                <p className="mt-1 text-[13px] text-[#455A79]">{info.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
