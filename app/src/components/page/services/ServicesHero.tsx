import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function ServicesHero() {
  return (
    <section className="border-b border-[#DCE8F8] bg-gradient-to-br from-[#F6FAFF] via-white to-[#EAF3FF] py-16 sm:py-22">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#E7F1FD] px-4 py-1.5 text-[12.5px] font-bold text-[#1565D8]">
              Professional Pharma Services
            </span>
            <h1 className="mt-5 text-[2.2rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0A2453] sm:text-[3rem] lg:text-[3.3rem]">
              Hands-On Solutions Beyond Just Software
            </h1>
            <p className="mt-4 max-w-[620px] text-[16px] leading-[1.65] text-[#455A79]">
              From digital transformation and retail optimization to guided data migration, staff training, and responsive technical support — we help your pharma team succeed from day one.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#1565D8] px-6 py-3 text-[14.5px] font-bold text-white transition hover:bg-[#0E56C9]"
              >
                Book Service Consultation <ArrowRight size={15} />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-full border border-[#CFE2FA] bg-white px-6 py-3 text-[14.5px] font-bold text-[#0A2453] transition hover:border-[#1565D8] hover:text-[#1565D8]"
              >
                View Plans
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-[#DCE8F8] bg-white p-6 shadow-[0_20px_48px_-26px_rgba(10,36,83,0.2)]">
            <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
              Service Scope Index
            </p>
            <ul className="mt-4 divide-y divide-[#E7F0FA] text-[14px] font-semibold text-[#0A2453]">
              {[
                "Digital Transformation Advisory",
                "Retail & Wholesale Optimization",
                "Inventory & Expiry Diagnostics",
                "GST & Financial Workflow Setup",
                "Guided Onboarding & Data Import",
                "Team Training & Priority Support",
              ].map((item, idx) => (
                <li key={item} className="flex items-center justify-between py-3">
                  <span>{item}</span>
                  <span className="text-xs font-bold text-[#9DBCE6]">0{idx + 1}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
