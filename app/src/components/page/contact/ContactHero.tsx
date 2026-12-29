export default function ContactHero() {
  return (
    <section className="border-b border-[#DCE8F8] bg-gradient-to-br from-[#F4F9FF] via-white to-[#EAF3FF] py-14 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[680px]">
            <span className="inline-flex items-center rounded-full bg-[#C6F1D6] px-4 py-1.5 text-[12.5px] font-bold text-[#0F5F35]">
              Contact Smart Pharma Network
            </span>
            <h1 className="mt-4 text-[2.2rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0A2453] sm:text-[3rem]">
              Let&apos;s Talk About Your Pharma Workflow
            </h1>
            <p className="mt-3.5 text-[16px] leading-[1.6] text-[#455A79]">
              Reach out for product demos, branch quotations, onboarding guidance, or technical assistance from Infozy SMS.
            </p>
          </div>
          {/* <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-[#DCE8F8] bg-white px-5 py-3.5">
              <p className="text-xs font-bold uppercase tracking-[0.05em] text-[#526582]">Typical Reply</p>
              <p className="mt-0.5 text-[15px] font-extrabold text-[#1565D8]">Within 1 Business Day</p>
            </div>
            <div className="rounded-2xl border border-[#DCE8F8] bg-white px-5 py-3.5">
              <p className="text-xs font-bold uppercase tracking-[0.05em] text-[#526582]">Service Area</p>
              <p className="mt-0.5 text-[15px] font-extrabold text-[#0A2453]">Pan-India Cloud</p>
            </div>
          </div> */}
        </div>
      </div>
    </section>
  );
}
