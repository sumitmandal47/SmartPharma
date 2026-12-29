import { CheckCircle2, ShoppingCart } from "lucide-react";

export default function RetailSolutions() {
  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1565D8]">
              <ShoppingCart size={23} />
            </span>
            <h2 className="mt-4 text-[1.75rem] font-extrabold text-[#0A2453] sm:text-[2.1rem]">
              Retail Pharmacy Solutions
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#455A79]">
              Designed to shorten counter queues, reduce billing mistakes, and help pharmacists serve prescriptions confidently even when a preferred brand is unavailable.
            </p>
            <ul className="mt-5 space-y-2.5">
              {[
                "Rapid counter POS setup with GST-ready thermal/A4 invoices",
                "Salt-composition substitute finder built beside checkout",
                "Regular patient history and repeat-refill reminders",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-[14px] font-medium text-[#1E3354]">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#13A65E]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF] p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#526582]">
              Retail Counter Flow
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {["1. Scan / Search Medicine", "2. Check Batch & Expiry", "3. Offer Salt Alternative", "4. Issue GST Receipt"].map((st) => (
                <div key={st} className="rounded-2xl border border-[#DCE8F8] bg-white p-4 text-[13.5px] font-bold text-[#0A2453]">
                  {st}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
