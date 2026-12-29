import { GraduationCap, LifeBuoy } from "lucide-react";

export default function TrainingAssistance() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#DCE8F8] bg-white p-8">
            <GraduationCap size={28} className="text-[#1565D8]" />
            <h2 className="mt-4 text-[1.45rem] font-extrabold text-[#0A2453]">Hands-On Team Training</h2>
            <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#455A79]">
              Short, practical walkthroughs tailored to each role — cashiers learn rapid billing, store managers master batch returns, and owners explore margin dashboards.
            </p>
          </div>
          <div className="rounded-3xl border border-[#CFE2FA] bg-[#EEF5FF] p-8">
            <LifeBuoy size={28} className="text-[#1565D8]" />
            <h2 className="mt-4 text-[1.45rem] font-extrabold text-[#0A2453]">Technical Assistance Desk</h2>
            <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#354B6B]">
              Get help with printer templates, GST settings, branch sync questions, or permission adjustments from specialists who understand pharmacy operations.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
