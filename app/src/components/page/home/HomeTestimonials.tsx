import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "Having retail billing, salt-formula alternatives, and branch stock inside one screen completely changed how quickly our evening counter serves patients.",
    role: "Independent Retail Pharmacy Owner",
    region: "Maharashtra · Representative Feedback",
    initials: "RP",
  },
  {
    quote:
      "Managing wholesale rate slabs and party ledgers used to take two separate software tools. Now our dispatch and billing teams work from live numbers.",
    role: "Wholesale Pharma Distributor",
    region: "Gujarat · Representative Feedback",
    initials: "WD",
  },
  {
    quote:
      "As we expanded to multiple outlets, strict company separation with consolidated owner reporting gave us the clarity we were missing.",
    role: "Multi-Branch Pharmacy Operator",
    region: "Karnataka · Representative Feedback",
    initials: "MB",
  },
] as const;

export default function HomeTestimonials() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div>
            <p className="section-rule text-[14px] font-bold text-[#0A2453]">Voices From Pharma</p>
            <h2 className="mt-2 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.2rem]">
              Designed Around Real Counter Feedback
            </h2>
          </div>
          <Link
            href="/about"
            className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-bold text-[#1565D8] hover:text-[#0E56C9]"
          >
            Read our story <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.role}
              className="flex flex-col justify-between rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF] p-6 transition hover:border-[#A6C9F7] hover:bg-white sm:p-7"
            >
              <div>
                <Quote size={24} className="text-[#1565D8]/45" />
                <blockquote className="mt-4 text-[14.5px] leading-[1.65] font-medium text-[#1E3354]">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
              </div>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-[#E3EEFB] pt-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0A2453] text-xs font-extrabold text-white">
                  {t.initials}
                </span>
                <div>
                  <p className="text-[13.5px] font-extrabold text-[#0A2453]">{t.role}</p>
                  <p className="text-[12px] font-medium text-[#526582]">{t.region}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
