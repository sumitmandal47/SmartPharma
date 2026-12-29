import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FeaturesHero() {
  return (
    <section className="relative overflow-hidden bg-[#071E46] py-16 text-white sm:py-22">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_15%,rgba(28,115,232,0.34),transparent_70%),radial-gradient(45%_45%_at_12%_85%,rgba(19,166,94,0.16),transparent_70%)]"
      />
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[740px]">
          <span className="inline-flex items-center rounded-full bg-white/12 px-4 py-1 text-[12.5px] font-bold text-[#93C5FD] ring-1 ring-white/15">
            Software Capabilities · 15 Core Modules
          </span>
          <h1 className="mt-5 text-[2.2rem] font-extrabold leading-[1.12] tracking-[-0.03em] sm:text-[3rem] lg:text-[3.3rem]">
            Every Feature Your Pharma Business Needs — Engineered in Detail
          </h1>
          <p className="mt-4 text-[16px] leading-[1.65] text-sky-100/82 sm:text-[17px]">
            Explore how Smart Pharma Network handles multi-company isolation, retail &amp; wholesale billing, batch-expiry control, salt-formula intelligence, GST compliance, and security.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-bold text-[#0A2453] transition hover:bg-[#EFF6FF]"
            >
              View Plans <ArrowRight size={15} />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/8 px-6 py-3 text-[14px] font-bold text-white transition hover:bg-white/15"
            >
              See Workflow
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
