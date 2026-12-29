import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export default function PricingCta() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#0A2453] via-[#0F3372] to-[#1565D8] p-8 text-center text-white shadow-[0_26px_60px_-24px_rgba(10,36,83,0.45)] sm:p-12 md:flex md:items-center md:justify-between md:gap-8 md:text-left">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-white/10 blur-3xl"
          />

          <div className="relative z-10 max-w-[600px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/14 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#C6F1D6] ring-1 ring-white/20">
              <Sparkles size={13} /> Smart Pharma Ultimate
            </span>
            <h2 className="mt-4 text-[1.75rem] font-extrabold leading-tight tracking-[-0.025em] sm:text-[2.2rem]">
              Ready to Simplify Your Pharma Business?
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-sky-100/88">
              Bring your companies, branches, inventory and sales together with Smart
              Pharma Network.
            </p>
          </div>

          <div className="relative z-10 mt-7 flex shrink-0 flex-wrap justify-center gap-3 md:mt-0">
            <Link
              href="/contact?plan=ultimate"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14.5px] font-extrabold text-[#0A2453] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#EFF6FF]"
            >
              Get Started with Ultimate <ArrowRight size={15} />
            </Link>
            <Link
              href="/contact?plan=ultimate&intent=demo"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3.5 text-[14px] font-bold text-white transition hover:bg-white/20"
            >
              Request a Demo
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
