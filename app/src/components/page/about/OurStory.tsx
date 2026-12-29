import { HeartHandshake } from "lucide-react";

const STORY_MILESTONES = [
  {
    phase: "Phase 1 · Listening",
    title: "Shadowing Real Medical Stores & Distributors",
    detail:
      "We started by observing daily billing queues, expiry checks, and late-night distributor reconciliations across retail counters and wholesale hubs.",
  },
  {
    phase: "Phase 2 · Architecting",
    title: "Designing One Multi-Company Cloud Backbone",
    detail:
      "Instead of bolting features onto legacy desktop forms, Infozy SMS engineered a modern cloud workspace supporting isolated companies and unlimited branches.",
  },
  {
    phase: "Phase 3 · Intelligence",
    title: "Connecting Medicines to Their Network",
    detail:
      "We unified salt-formula search, equivalent alternative discovery, and nearby stockist lookup directly beside invoicing so pharmacists never lose a sale.",
  },
] as const;

export default function OurStory() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <p className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">Our Story</p>
            <h2 className="mt-2 text-[1.8rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.2rem]">
              Shaped by Real Pharmacy Counters &amp; Supply Chains
            </h2>
            <div className="mt-8 space-y-6 border-l-2 border-[#CFE2FA] pl-6">
              {STORY_MILESTONES.map((m) => (
                <div key={m.phase} className="relative">
                  <span className="absolute top-1.5 -left-[31px] h-3.5 w-3.5 rounded-full border-2 border-white bg-[#1565D8] shadow-sm" />
                  <p className="text-xs font-extrabold uppercase tracking-[0.05em] text-[#1565D8]">{m.phase}</p>
                  <h3 className="mt-1 text-[17px] font-extrabold text-[#0A2453]">{m.title}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[#455A79]">{m.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-[#0A2453] to-[#12499E] p-8 text-white shadow-[0_24px_54px_-24px_rgba(6,26,61,0.55)] lg:sticky lg:top-[100px]">
            <HeartHandshake size={32} className="text-[#93C5FD]" />
            <h3 className="mt-5 text-[1.5rem] font-extrabold leading-snug">
              &ldquo;Smarter Medicine. Stronger Business.&rdquo;
            </h3>
            <p className="mt-3 text-[14.5px] leading-[1.65] text-sky-100/85">
              Created by Infozy SMS, Smart Pharma Network bridges software reliability with real-world pharmaceutical workflows — empowering independent stores and growing networks alike.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-3.5 border-t border-white/15 pt-6">
              <div>
                <p className="text-2xl font-extrabold">86K+</p>
                <p className="text-xs text-sky-100/75">Indexed medicines</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold">24/7</p>
                <p className="text-xs text-sky-100/75">Cloud accessibility</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
