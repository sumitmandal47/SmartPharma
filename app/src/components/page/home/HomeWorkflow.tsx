import Link from "next/link";
import { ArrowRight, BarChart3, Building2, Layers, Package, ShoppingCart } from "lucide-react";

const WORKFLOW_STEPS = [
  { step: "01", title: "Company Setup", desc: "Add companies, GST profiles & branches", icon: Building2 },
  { step: "02", title: "Purchase Inward", desc: "Log suppliers, batches, MRP & expiry", icon: Package },
  { step: "03", title: "Smart Inventory", desc: "Live stock synced across every location", icon: Layers },
  { step: "04", title: "Retail & Wholesale", desc: "Fast POS billing & bulk order dispatch", icon: ShoppingCart },
  { step: "05", title: "Growth Insights", desc: "Track profit, expiry risk & top SKUs", icon: BarChart3 },
] as const;

export default function HomeWorkflow() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[660px] text-center">
          <p className="section-rule text-[14px] font-bold text-[#0A2453]">Business Workflow</p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.25rem]">
            From Setup to Daily Growth in Five Clear Stages
          </h2>
        </div>

        <div className="relative mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-9 right-10 left-10 hidden h-0.5 bg-gradient-to-r from-[#CFE2FA] via-[#1565D8]/50 to-[#CFE2FA] lg:block"
          />
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative flex flex-col items-center rounded-2xl border border-[#E1ECFA] bg-[#F8FBFF] p-5 text-center transition hover:border-[#9EC4F6] hover:bg-white"
              >
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1565D8] text-white shadow-[0_10px_20px_-10px_rgba(21,101,216,0.65)]">
                  <Icon size={23} />
                </span>
                <span className="mt-3 text-[11px] font-extrabold tracking-[0.08em] text-[#1565D8]">
                  STEP {item.step}
                </span>
                <h3 className="mt-1 text-[15.5px] font-extrabold text-[#0A2453]">{item.title}</h3>
                <p className="mt-1.5 text-[13px] leading-[1.45] text-[#526582]">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-9 text-center">
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-2 rounded-full border border-[#CFE2FA] bg-white px-6 py-3 text-[14px] font-bold text-[#0A2453] transition hover:border-[#1565D8] hover:bg-[#EEF5FF] hover:text-[#1565D8]"
          >
            View Complete Step-by-Step Workflow <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
