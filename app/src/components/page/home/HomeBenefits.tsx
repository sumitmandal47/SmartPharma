import { ShieldCheck, TrendingUp, Users, Zap } from "lucide-react";

const BENEFITS = [
  { icon: Zap, metric: "Faster", label: "Counter Checkout", desc: "Quick medicine lookup, batch selection, and GST-compliant invoices." },
  { icon: ShieldCheck, metric: "99.9%", label: "Cloud Availability", desc: "Encrypted backups and reliable access across desktop and tablet." },
  { icon: TrendingUp, metric: "Higher", label: "Inventory Turnover", desc: "Catch slow-moving and near-expiry batches before they become losses." },
  { icon: Users, metric: "100%", label: "Role Accountability", desc: "Assign tailored access for owners, managers, cashiers, and staff." },
] as const;

export default function HomeBenefits() {
  return (
    <section className="bg-gradient-to-r from-[#EEF5FF] via-[#F6FAFF] to-[#E7F2FF] py-14 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.label}
                className="rounded-2xl border border-white bg-white/90 p-6 shadow-[0_12px_28px_-20px_rgba(10,36,83,0.2)] backdrop-blur-sm"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8]">
                  <Icon size={20} />
                </span>
                <p className="mt-4 text-[1.6rem] font-extrabold leading-none text-[#0A2453]">{b.metric}</p>
                <p className="mt-1 text-[14px] font-extrabold text-[#1565D8]">{b.label}</p>
                <p className="mt-2 text-[13px] leading-[1.5] text-[#455A79]">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
