import Link from "next/link";
import { ArrowRight, Headphones } from "lucide-react";

export default function ServicesCta() {
  return (
    <section className="pb-16 pt-2 sm:pb-20">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-[#071E46] p-8 text-center text-white sm:p-10 md:flex-row md:text-left">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-[#93C5FD]">
              <Headphones size={14} /> Service Inquiry
            </span>
            <h2 className="mt-2 text-[1.6rem] font-extrabold sm:text-[1.95rem]">
              Need onboarding, migration, or workflow guidance?
            </h2>
            <p className="mt-1.5 text-[14.5px] text-sky-100/80">
              Tell us about your pharmacy or distribution setup and we&apos;ll recommend the right rollout plan.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14.5px] font-extrabold text-[#0A2453] transition hover:bg-[#EFF6FF]"
          >
            Talk to Our Team <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
