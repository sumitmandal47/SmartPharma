import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FeaturesCta() {
  return (
    <section className="pb-16 pt-4 sm:pb-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#0A2453] via-[#10387E] to-[#1565D8] p-8 text-center text-white sm:p-11 md:flex-row md:text-left">
          <div className="max-w-[600px]">
            <h2 className="text-[1.7rem] font-extrabold sm:text-[2.1rem]">
              Ready to put all 15 modules to work?
            </h2>
            <p className="mt-2 text-[15px] text-sky-100/85">
              Compare illustrative plans or schedule a walkthrough tailored to your retail or wholesale workflow.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 shrink-0">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14.5px] font-extrabold text-[#0A2453] transition hover:bg-[#EFF6FF]"
            >
              Compare Plans <ArrowRight size={15} />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-[14.5px] font-bold text-white transition hover:bg-white/12"
            >
              Request Demo
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
