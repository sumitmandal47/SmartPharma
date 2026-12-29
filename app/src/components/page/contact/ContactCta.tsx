import Link from "next/link";
import { ArrowRight, Headphones } from "lucide-react";

export default function ContactCta() {
  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-[#CFE2FA] bg-[#EEF5FF] p-8 text-center md:flex-row md:text-left">
          <div className="flex items-center gap-3.5">
            <span className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-[#1565D8] text-white sm:flex">
              <Headphones size={22} />
            </span>
            <div>
              <h2 className="text-[1.4rem] font-extrabold text-[#0A2453]">Looking for instant answers first?</h2>
              <p className="text-[14px] text-[#455A79]">Browse our searchable FAQ or step-by-step workflow guide.</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/faq" className="inline-flex items-center gap-2 rounded-full bg-[#1565D8] px-5 py-2.5 text-[14px] font-bold text-white hover:bg-[#0E56C9]">
              Search FAQs <ArrowRight size={15} />
            </Link>
            <Link href="/how-it-works" className="inline-flex items-center gap-2 rounded-full border border-[#B6D2F7] bg-white px-5 py-2.5 text-[14px] font-bold text-[#0A2453] hover:border-[#1565D8]">
              How It Works
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
