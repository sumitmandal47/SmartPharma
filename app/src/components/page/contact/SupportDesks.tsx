import { Store, Wrench } from "lucide-react";

export default function SupportDesks() {
  return (
    <section className="border-t border-[#E3EEFB] bg-[#F8FBFF] py-14 sm:py-18">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#DCE8F8] bg-white p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8]">
              <Store size={22} />
            </span>
            <h2 className="mt-4 text-[1.35rem] font-extrabold text-[#0A2453]">Sales Support</h2>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#455A79]">
              Get help comparing Starter, Professional, and Enterprise tiers, estimating additional branch counts, or scheduling a custom demo for stakeholders.
            </p>
            <p className="mt-4 text-[13px] font-bold text-[#1565D8]">Ideal for: New evaluations, quotes &amp; partnerships</p>
          </div>

          <div className="rounded-3xl border border-[#DCE8F8] bg-white p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F9EE] text-[#0F5F35]">
              <Wrench size={22} />
            </span>
            <h2 className="mt-4 text-[1.35rem] font-extrabold text-[#0A2453]">Technical Support</h2>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#455A79]">
              Receive practical assistance with GST invoice setup, role permissions, batch imports, branch sync questions, and daily counter troubleshooting.
            </p>
            <p className="mt-4 text-[13px] font-bold text-[#0F5F35]">Ideal for: Existing accounts &amp; active onboarding</p>
          </div>
        </div>
      </div>
    </section>
  );
}
