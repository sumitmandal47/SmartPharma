export default function InventoryOptimization() {
  return (
    <section className="border-y border-[#E3EEFB] bg-[#F8FBFF] py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[660px]">
          <p className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
            Inventory Optimization
          </p>
          <h2 className="mt-2 text-[1.75rem] font-extrabold text-[#0A2453] sm:text-[2.2rem]">
            Turn Blocked Capital Into Healthy Shelf Turnover
          </h2>
        </div>
        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            { title: "Dead-Stock Detection", pct: "Monitor", desc: "Spot slow-moving SKUs early so you can rebalance stock across branches or pause unnecessary reorders.", color: "bg-[#1565D8]", width: "78%" },
            { title: "Reorder Precision", pct: "Automate", desc: "Set smart minimum levels per product so high-demand medicines never run out mid-week.", color: "bg-[#13A65E]", width: "90%" },
            { title: "Expiry Risk Control", pct: "Protect", desc: "Proactive 30/60/90-day batch warnings protect margin and keep supplier returns on time.", color: "bg-[#0A2453]", width: "84%" },
          ].map((m) => (
            <div key={m.title} className="rounded-2xl border border-[#DCE8F8] bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[16.5px] font-extrabold text-[#0A2453]">{m.title}</h3>
                <span className="text-xs font-extrabold text-[#1565D8]">{m.pct}</span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#EAF1FB]">
                <div className={`h-full rounded-full ${m.color}`} style={{ width: m.width }} />
              </div>
              <p className="mt-3 text-[13.5px] leading-[1.55] text-[#455A79]">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
