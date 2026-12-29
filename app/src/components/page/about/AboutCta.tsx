import Link from "next/link";
import { ArrowRight, Network } from "lucide-react";

export default function AboutCta() {
  return (
    <section className="pb-16 pt-4 sm:pb-20">
      <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-[#CFE2FA] bg-[#EEF5FF] p-8 text-center md:flex-row md:p-10 md:text-left">
          <div className="max-w-[580px]">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-[#1565D8]">
              <Network size={14} /> Partner With Infozy SMS
            </span>
            <h2 className="mt-2 text-[1.6rem] font-extrabold text-[#0A2453] sm:text-[1.95rem]">
              Want to see how the platform fits your pharma business?
            </h2>
            <p className="mt-2 text-[14.5px] text-[#455A79]">
              Walk through the complete workflow or connect with our team for a tailored discussion.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 rounded-full bg-[#1565D8] px-6 py-3 text-[14px] font-bold text-white transition hover:bg-[#0E56C9]"
            >
              How It Works <ArrowRight size={15} />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-[#B6D2F7] bg-white px-6 py-3 text-[14px] font-bold text-[#0A2453] transition hover:border-[#1565D8] hover:text-[#1565D8]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
