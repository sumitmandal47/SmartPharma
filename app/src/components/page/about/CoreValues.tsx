const CORE_VALUES = [
  { num: "01", title: "Speed at the Counter", desc: "Every screen is optimized for fast lookup, fewer clicks, and smooth patient checkout during peak hours." },
  { num: "02", title: "Data Integrity First", desc: "Clear company isolation, accurate batch histories, and auditable ledgers keep every figure trustworthy." },
  { num: "03", title: "Practical Innovation", desc: "We build tools that solve daily pharma realities — not bloated menus that slow teams down." },
  { num: "04", title: "Transparent Simplicity", desc: "Clean workflows, straightforward onboarding, and honest guidance from day one." },
  { num: "05", title: "Network Collaboration", desc: "Stronger connections between stockists, wholesalers, and retailers ensure medicines stay available." },
  { num: "06", title: "Continuous Care", desc: "Regular cloud improvements and dependable support evolve alongside your business." },
] as const;

export default function CoreValues() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[620px]">
          <p className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">Our Core Values</p>
          <h2 className="mt-2 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.2rem]">
            Principles That Guide Every Product Decision
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 divide-y divide-[#DCE8F8] border-y border-[#DCE8F8] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
          {CORE_VALUES.map((val, i) => (
            <div
              key={val.num}
              className={`py-7 sm:px-6 ${i >= 3 ? "lg:border-t lg:border-[#DCE8F8]" : ""} ${
                i % 3 !== 0 ? "lg:border-l lg:border-[#DCE8F8]" : ""
              }`}
            >
              <span className="text-[13px] font-extrabold tracking-[0.08em] text-[#1565D8]">{val.num}</span>
              <h3 className="mt-2 text-[17.5px] font-extrabold text-[#0A2453]">{val.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#455A79]">{val.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
