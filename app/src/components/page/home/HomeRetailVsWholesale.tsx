import Link from "next/link";
import { ArrowRight, CheckCircle2, ShoppingCart, Truck } from "lucide-react";

export default function HomeRetailVsWholesale() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="section-rule text-[14px] font-bold text-[#0A2453]">
            Built for Both Models
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.25rem]">
            Retail vs Wholesale Business Management
          </h2>
          <p className="mt-3 text-[15px] leading-[1.6] text-[#455A79]">
            Run counter sales and bulk distribution seamlessly inside one software environment — or enable only what your business needs.
          </p>
        </div>

        <div className="mt-11 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#CFE2FA] bg-gradient-to-br from-[#F4F9FF] to-white p-7 sm:p-8">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1565D8] text-white shadow-sm">
                <ShoppingCart size={23} />
              </span>
              <div>
                <h3 className="text-[20px] font-extrabold text-[#0A2453]">Retail Pharmacy Mode</h3>
                <p className="text-[13px] font-semibold text-[#1565D8]">Designed for high-speed medical stores</p>
              </div>
            </div>
            <ul className="mt-6 space-y-3">
              {[
                "Instant POS billing with barcode & medicine name lookup",
                "Patient history and repeat prescription tracking",
                "Strip/loose-unit sales with automatic MRP & GST",
                "Salt alternative prompts when stock runs low",
                "Daily cash drawer, card & UPI closing summaries",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[14px] text-[#304769]">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#1565D8]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/services"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#1565D8] px-5 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-[#0E56C9]"
            >
              Explore Retail Solutions <ArrowRight size={15} />
            </Link>
          </div>

          <div className="rounded-3xl border border-[#1565D8]/30 bg-gradient-to-br from-[#0A2453] to-[#124290] p-7 text-white sm:p-8">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-[#93C5FD] ring-1 ring-white/20">
                <Truck size={23} />
              </span>
              <div>
                <h3 className="text-[20px] font-extrabold text-white">Wholesale Distribution Mode</h3>
                <p className="text-[13px] font-semibold text-[#93C5FD]">Engineered for stockists, agencies & bulk supply</p>
              </div>
            </div>
            <ul className="mt-6 space-y-3">
              {[
                "Bulk order entry with party-specific discounts & free schemes",
                "Distributor ledgers, credit limits & outstanding aging",
                "Batch-wise rate slabs and HSN/GST tax summaries",
                "Dispatch tracking, challans & sales return adjustments",
                "Dealer network visibility for faster fulfillment",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[14px] text-sky-50/92">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#6EE7B7]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/services"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13.5px] font-bold text-[#0A2453] transition hover:bg-[#EFF6FF]"
            >
              Explore Wholesale Solutions <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
