import { PRICING_ADD_ONS } from "./pricingData";

export default function PricingAddOns() {
  return (
    <section className="border-t border-[#E3EEFB] bg-white py-14 sm:py-18">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <h2 className="text-[1.7rem] font-extrabold text-[#0A2453] sm:text-[2rem]">Optional Add-Ons</h2>
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PRICING_ADD_ONS.map((addon) => (
            <div key={addon.title} className="rounded-2xl border border-[#DCE8F8] bg-[#F9FCFF] p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.05em] text-[#1565D8]">{addon.price}</p>
              <h3 className="mt-2 text-[15.5px] font-extrabold text-[#0A2453]">{addon.title}</h3>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[#455A79]">{addon.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
