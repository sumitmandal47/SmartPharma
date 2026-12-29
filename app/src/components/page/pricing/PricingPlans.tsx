import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { PRICING_PLANS, type BillingCycle } from "./pricingData";

interface PricingPlansProps {
  billing: BillingCycle;
}

export default function PricingPlans({ billing }: PricingPlansProps) {
  const isYearly = billing === "yearly";

  return (
    <section className="py-14 sm:py-18">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch lg:gap-7">
          {PRICING_PLANS.map((plan) => {
            const Icon = plan.icon;
            const price = isYearly ? plan.yearlyIllustrative : plan.monthlyIllustrative;
            return (
              <article
                key={plan.id}
                className={`relative flex flex-col rounded-3xl border p-7 transition-all sm:p-8 ${
                  plan.featured
                    ? "border-[#1565D8] bg-gradient-to-b from-[#0A2453] to-[#061A3D] text-white shadow-[0_24px_56px_-22px_rgba(6,26,61,0.58)] lg:-my-3 lg:py-10"
                    : "border-[#DCE8F8] bg-white text-[#0A2453] shadow-[0_10px_28px_-20px_rgba(10,36,83,0.16)]"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#13A65E] px-3.5 py-1 text-[11.5px] font-extrabold text-white shadow-md">
                    <Sparkles size={12} /> {plan.badge}
                  </span>
                )}
                <div className="flex items-center gap-3">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${plan.featured ? "bg-white/14 text-[#93C5FD]" : "bg-[#EEF5FF] text-[#1565D8]"}`}>
                    <Icon size={22} />
                  </span>
                  <h2 className="text-[20px] font-extrabold">{plan.name}</h2>
                </div>
                <p className={`mt-3 text-[13.5px] leading-[1.5] ${plan.featured ? "text-sky-100/80" : "text-[#455A79]"}`}>
                  {plan.tagline}
                </p>
                <div className={`mt-6 border-b pb-6 ${plan.featured ? "border-white/15" : "border-[#E6EFFA]"}`}>
                  {price ? (
                    <>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[2.3rem] font-extrabold leading-none tabular-nums">{price}</span>
                        <span className={`text-[13.5px] font-semibold ${plan.featured ? "text-sky-100/75" : "text-[#526582]"}`}>
                          / mo *
                        </span>
                      </div>
                      <p className={`mt-2 text-[12px] font-medium ${plan.featured ? "text-[#9FE8BE]" : "text-[#526582]"}`}>
                        {isYearly ? plan.yearlyNote : "Illustrative monthly estimate"}
                      </p>
                    </>
                  ) : (
                    <>
                      <span className="text-[2.3rem] font-extrabold leading-none">Custom</span>
                      <p className="mt-2 text-[12px] font-medium text-[#526582]">
                        Tailored quote for branches &amp; ERP scope
                      </p>
                    </>
                  )}
                </div>

                <ul className="mt-6 flex-1 space-y-3">
                  {plan.highlights.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[14px]">
                      <Check size={16} strokeWidth={2.8} className={`mt-0.5 shrink-0 ${plan.featured ? "text-[#7AE8AC]" : "text-[#1565D8]"}`} />
                      <span className={plan.featured ? "text-sky-50/92" : "text-[#304769]"}>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.ctaHref}
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[14px] font-extrabold transition ${
                    plan.featured
                      ? "bg-white text-[#0A2453] hover:bg-[#EFF6FF]"
                      : "bg-[#EEF5FF] text-[#0A2453] ring-1 ring-[#CFE2FA] hover:bg-[#1565D8] hover:text-white"
                  }`}
                >
                  {plan.ctaLabel} <ArrowRight size={15} />
                </Link>
              </article>
            );
          })}
        </div>
        <p className="mt-6 text-center text-[12.5px] font-medium text-[#526582]">
          * All displayed amounts are illustrative examples only and do not constitute official binding pricing. Applicable taxes (GST) and custom setup fees are finalized during quotation.
        </p>
      </div>
    </section>
  );
}
