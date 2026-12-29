export default function HowItWorksHero() {
  return (
    <section className="relative overflow-hidden border-b border-[#DCE8F8] bg-gradient-to-br from-[#0A2453] via-[#0E3373] to-[#1565D8] py-16 text-white sm:py-22">
      <div className="mx-auto max-w-[1000px] px-4 text-center sm:px-6 lg:px-8">
        <span className="inline-flex items-center rounded-full bg-white/14 px-4 py-1.5 text-[12.5px] font-bold text-[#93C5FD] ring-1 ring-white/20">
          End-to-End Platform Walkthrough
        </span>
        <h1 className="mt-5 text-[2.2rem] font-extrabold leading-[1.12] tracking-[-0.03em] sm:text-[3rem] lg:text-[3.3rem]">
          How Smart Pharma Network Works From Day One
        </h1>
        <p className="mx-auto mt-4 max-w-[680px] text-[16px] leading-[1.65] text-sky-100/85">
          Follow the complete 10-stage journey — from initial registration and multi-branch setup to daily billing, dealer discovery, and executive reporting.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {[
            { label: "Setup (01–03)", href: "#registration" },
            { label: "Inventory & PO (04–06)", href: "#medicine-setup" },
            { label: "Sales (07–08)", href: "#retail-workflow" },
            { label: "Network (09)", href: "#dealer-network" },
            { label: "Reports (10)", href: "#reports-monitoring" },
          ].map((chip) => (
            <a
              key={chip.label}
              href={chip.href}
              className="rounded-full bg-white/12 px-4 py-2 text-[13px] font-bold text-white ring-1 ring-white/20 transition hover:bg-white hover:text-[#0A2453]"
            >
              {chip.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
