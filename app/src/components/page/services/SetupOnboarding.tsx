import { CheckCircle2, Rocket, Settings2, ShieldCheck } from "lucide-react";

const SETUP_STEPS = [
  { day: "Step 1", title: "Workspace Provisioning", desc: "Company profiles, GSTIN settings, and branch hierarchy configured.", icon: Rocket },
  { day: "Step 2", title: "Catalog & Stock Import", desc: "Opening inventory, batches, and supplier lists imported cleanly.", icon: ShieldCheck },
  { day: "Step 3", title: "Role & Counter Setup", desc: "Cashier, manager, and owner permissions assigned accurately.", icon: Settings2 },
  { day: "Step 4", title: "Assisted Go-Live", desc: "First invoices verified live with our onboarding team on standby.", icon: CheckCircle2 },
] as const;

export default function SetupOnboarding() {
  return (
    <section className="bg-[#F4F9FF] py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[620px]">
          <p className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
            Setup &amp; Onboarding
          </p>
          <h2 className="mt-2 text-[1.75rem] font-extrabold text-[#0A2453] sm:text-[2.2rem]">
            Guided Implementation That Gets You Live Quickly
          </h2>
        </div>
        <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SETUP_STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.day} className="rounded-2xl border border-[#DCE8F8] bg-white p-6">
                <div className="flex items-center justify-between">
                  <Icon size={21} className="text-[#1565D8]" />
                  <span className="rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1565D8]">{s.day}</span>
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
