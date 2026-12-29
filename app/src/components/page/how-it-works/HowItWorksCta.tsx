import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HowItWorksCta() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#0A2453] to-[#1565D8] p-8 text-center text-white sm:p-11 md:flex-row md:text-left">
          <div>
            <h2 className="text-[1.7rem] font-extrabold sm:text-[2.1rem]">Ready to start your setup?</h2>
            <p className="mt-1.5 text-[15px] text-sky-100/85">
              Sign in to explore the workspace, compare illustrative plans, or request a guided walkthrough.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 shrink-0">
            <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14.5px] font-extrabold text-[#0A2453] hover:bg-[#EFF6FF]">
              Request Demo <ArrowRight size={15} />
            </Link>
            <Link href="/pricing" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-[14.5px] font-bold text-white hover:bg-white/12">
              View Pricing
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
