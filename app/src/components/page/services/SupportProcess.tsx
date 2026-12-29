const SUPPORT_SLA = [
  { step: "01", title: "Log Request", detail: "Reach out via email, WhatsApp, or guided onboarding ticket.", time: "Instant" },
  { step: "02", title: "Specialist Triage", detail: "Routed to a pharma workflow engineer who knows billing & stock.", time: "Same Day" },
  { step: "03", title: "Guided Resolution", detail: "Step-by-step fix or live screen-share session if needed.", time: "Priority Track" },
  { step: "04", title: "Follow-Up Check", detail: "Confirmed smooth counter operation and preventive tips.", time: "Ongoing" },
] as const;

export default function SupportProcess() {
  return (
    <section className="border-t border-[#E3EEFB] bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[640px] text-center">
          <p className="section-rule text-[14px] font-bold text-[#0A2453]">Support Process</p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold text-[#0A2453] sm:text-[2.2rem]">
            Clear, Responsive Help Whenever You Need It
          </h2>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORT_SLA.map((item) => (
            <div key={item.step} className="rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF] p-6">
              <div className="flex items-center justify-between">
                <span className="text-lg font-extrabold text-[#1565D8]">{item.step}</span>
                <span className="rounded-full bg-[#C6F1D6] px-2.5 py-0.5 text-[11px] font-bold text-[#0F5F35]">{item.time}</span>
              </div>
              <h3 className="mt-3 text-[16px] font-extrabold text-[#0A2453]">{item.title}</h3>
              <p className="mt-1.5 text-[13.5px] text-[#455A79]">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
