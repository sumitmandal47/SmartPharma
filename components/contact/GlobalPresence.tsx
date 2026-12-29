import { Globe2 } from "lucide-react";
import { INDIA_BRANCH, INTERNATIONAL_BRANCHES } from "@/data/branches";
import IndiaBranchCard from "./IndiaBranchCard";
import InternationalBranchCard from "./InternationalBranchCard";

export default function GlobalPresence() {
  const totalCountries = 1 + INTERNATIONAL_BRANCHES.length;
  const totalOffices =
    INDIA_BRANCH.offices.length + INTERNATIONAL_BRANCHES.length;

  return (
    <section
      aria-labelledby="global-presence-heading"
      className="relative overflow-x-clip bg-gradient-to-b from-[#FCFBFF] via-white to-[#F8F7FC] py-14 sm:py-20 lg:py-24"
    >
      {/* Subtle decorative purple radial highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full bg-[#7C3AED]/[0.06] blur-3xl"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <header className="mx-auto max-w-[740px] text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E5DDFB] bg-[#F5F3FF] px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#6D28D9]">
            <Globe2 size={14} strokeWidth={2.2} aria-hidden="true" />
            Registered &amp; Operator Offices
          </span>

          <h2
            id="global-presence-heading"
            className="mt-5 text-[2.25rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#5B21B6] sm:text-[3rem] lg:text-[3.35rem]"
          >
            Our Global Presence
          </h2>

          <p className="mx-auto mt-4 max-w-[600px] text-[15.5px] leading-[1.68] text-[#475569] sm:text-[17px]">
            Explore our registered and operator offices across India and
            worldwide.
          </p>

          {/* Compact Factual Summary */}
          <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl border border-[#ECE8F8] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#334155] shadow-[0_6px_20px_-12px_rgba(91,33,182,0.14)]">
            <span>
              <strong className="font-extrabold text-[#5B21B6]">
                {totalCountries}
              </strong>{" "}
              Countries
            </span>
            <span className="h-3.5 w-px bg-[#E2E8F0]" aria-hidden="true" />
            <span>
              <strong className="font-extrabold text-[#5B21B6]">
                {totalOffices}
              </strong>{" "}
              Verified Offices
            </span>
            <span className="h-3.5 w-px bg-[#E2E8F0]" aria-hidden="true" />
            <span>India HQ &amp; Global Branches</span>
          </div>
        </header>

        {/* Featured India Branch Card */}
        <div className="mt-12 sm:mt-16">
          <div className="mb-4 flex items-center gap-3">
            <h3 className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-[#6D28D9]">
              Registered Headquarters
            </h3>
            <span
              className="h-px flex-1 bg-gradient-to-r from-[#DDD6FE] to-transparent"
              aria-hidden="true"
            />
          </div>
          <IndiaBranchCard branch={INDIA_BRANCH} />
        </div>

        {/* International Branches 3-Column Grid */}
        <div className="mt-12 sm:mt-16">
          <div className="mb-6 flex items-center gap-3">
            <h3 className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-[#6D28D9]">
              International Branches
            </h3>
            <span
              className="h-px flex-1 bg-gradient-to-r from-[#DDD6FE] to-transparent"
              aria-hidden="true"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {INTERNATIONAL_BRANCHES.map((branch) => (
              <InternationalBranchCard key={branch.id} branch={branch} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
