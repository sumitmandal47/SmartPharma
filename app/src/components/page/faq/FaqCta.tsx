import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FaqCta() {
  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-[920px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-5 rounded-3xl bg-[#0A2453] p-8 text-center text-white sm:p-10 md:flex-row md:text-left">
          <div>
            <h2 className="text-[1.55rem] font-extrabold">Still have questions?</h2>
            <p className="mt-1.5 text-[14.5px] text-sky-100/82">
              Our team is happy to answer workflow, onboarding, or multi-branch queries.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 shrink-0">
            <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-extrabold text-[#0A2453] hover:bg-[#EFF6FF]">
              Contact Us <ArrowRight size={15} />
            </Link>
            <Link href="/how-it-works" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-[14px] font-bold text-white hover:bg-white/12">
              How It Works
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
