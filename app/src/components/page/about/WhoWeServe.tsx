import Link from "next/link";
import { ArrowRight, Building2, Layers, Store, Truck } from "lucide-react";

const AUDIENCES = [
  { icon: Store, title: "Independent Medical Stores", desc: "Single-counter pharmacies ready to replace paper or dated desktop apps with fast cloud GST billing and expiry control." },
  { icon: Layers, title: "Multi-Branch Retail Chains", desc: "Growing pharmacy groups needing centralized pricing, stock transfers, staff roles, and outlet-by-outlet profit comparison." },
  { icon: Truck, title: "Wholesale Distributors & Stockists", desc: "Bulk suppliers managing free schemes, rate slabs, distributor ledgers, credit aging, and dispatch workflows." },
  { icon: Building2, title: "Multi-Company Pharma Groups", desc: "Operators running separate retail and wholesale legal entities who demand strict GST isolation with unified visibility." },
] as const;

export default function WhoWeServe() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[600px]">
            <p className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">Who We Serve</p>
            <h2 className="mt-2 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.2rem]">
              Built for Every Stage of Pharmaceutical Growth
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-bold text-[#1565D8] hover:text-[#0E56C9]"
          >
            View tailored services <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {AUDIENCES.map((a) => {
            const Icon = a.icon;
            return (
              <div
                key={a.title}
                className="flex items-start gap-4 rounded-2xl border border-[#DCE8F8] bg-[#FBFDFE] p-6 transition hover:border-[#9EC4F6] hover:bg-white"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0A2453] text-white">
                  <Icon size={22} />
                </span>
                <div>
                  <h3 className="text-[17px] font-extrabold text-[#0A2453]">{a.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-[1.6] text-[#455A79]">{a.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
