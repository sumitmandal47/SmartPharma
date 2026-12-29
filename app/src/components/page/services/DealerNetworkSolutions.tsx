import Link from "next/link";
import { ArrowRight, Network } from "lucide-react";

export default function DealerNetworkSolutions() {
  return (
    <section className="bg-[#071E46] py-16 text-white sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#93C5FD]">
              <Network size={14} /> Connected Supply Network
            </span>
            <h2 className="mt-3 text-[1.8rem] font-extrabold leading-tight sm:text-[2.2rem]">
              Dealer and Stockist Network Solutions
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.65] text-sky-100/82">
              Bridge the gap between local retail demand and wholesale stock availability. Discover nearby authorized stockists, compare sources, and keep urgent prescriptions moving.
            </p>
            <Link
              href="/features#stockist-discovery"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-bold text-[#0A2453] transition hover:bg-[#EFF6FF]"
            >
              Explore Discovery Module <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3 rounded-3xl border border-white/15 bg-white/6 p-6 text-center">
            {["Retailers", "Wholesalers", "Stockists"].map((node, i) => (
              <div key={node} className="rounded-2xl bg-white/10 px-3 py-6 ring-1 ring-white/15">
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#1565D8] text-xs font-extrabold">
                  0{i + 1}
                </span>
                <p className="mt-3 text-[14px] font-extrabold text-white">{node}</p>
                <p className="mt-1 text-[11px] text-sky-200/75">Connected Node</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
