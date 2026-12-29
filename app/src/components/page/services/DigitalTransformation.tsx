import { Sparkles } from "lucide-react";

export default function DigitalTransformation() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 rounded-3xl bg-[#0A2453] p-8 text-white sm:p-11 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#93C5FD]">
              <Sparkles size={14} /> Digital Transformation
            </span>
            <h2 className="mt-3 text-[1.75rem] font-extrabold leading-tight sm:text-[2.1rem]">
              Modernize Legacy Operations Without Disrupting Daily Sales
            </h2>
            <p className="mt-3 text-[14.5px] leading-[1.65] text-sky-100/82">
              We help traditional pharmacies transition smoothly off paper ledgers and aging desktop billing software into a structured, cloud-ready architecture.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: "Zero Disruption", desc: "Parallel transition so counters stay open during setup." },
              { label: "Clean Master Data", desc: "Structured SKUs, HSN codes, and supplier ledgers." },
              { label: "Owner Readiness", desc: "Live branch visibility from desktop or mobile browser." },
            ].map((p) => (
              <div key={p.label} className="rounded-2xl border border-white/12 bg-white/8 p-4">
                <h3 className="text-[14.5px] font-extrabold text-white">{p.label}</h3>
                <p className="mt-1.5 text-[12.5px] leading-[1.5] text-sky-100/78">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
