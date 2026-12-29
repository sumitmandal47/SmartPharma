import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Store } from "lucide-react";

export default function HomeMultiBranch() {
  return (
    <section className="bg-gradient-to-b from-[#F8FBFF] to-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#C6F1D6] px-3.5 py-1 text-[12.5px] font-bold text-[#0F5F35]">
              Built to Scale With You
            </span>
            <h2 className="mt-4 text-[1.8rem] font-extrabold leading-[1.16] tracking-[-0.025em] text-[#0A2453] sm:text-[2.25rem]">
              Multi-Company &amp; Multi-Branch Management Without Chaos
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.65] text-[#455A79]">
              Operate separate legal entities with complete data isolation while monitoring every retail outlet, wholesale depot, and warehouse from one owner account.
            </p>
            <div className="mt-6 space-y-3">
              {[
                { title: "Strict Company Data Isolation", desc: "Distinct GSTIN, billing series, inventory, and financial ledgers per company." },
                { title: "Centralized Branch Transfers", desc: "Move stock smoothly between godowns and retail counters with full audit logs." },
                { title: "Consolidated Executive View", desc: "Compare branch performance, top sellers, and expiring stock in real time." },
              ].map((row) => (
                <div key={row.title} className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#13A65E]" />
                  <div>
                    <p className="text-[14.5px] font-extrabold text-[#0A2453]">{row.title}</p>
                    <p className="text-[13.5px] text-[#526582]">{row.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/how-it-works"
              className="mt-7 inline-flex items-center gap-2 text-[14px] font-bold text-[#1565D8] hover:text-[#0E56C9]"
            >
              See how multi-branch setup works <ArrowRight size={15} />
            </Link>
          </div>

          <div className="rounded-3xl border border-[#DCE8F8] bg-white p-6 shadow-[0_20px_48px_-26px_rgba(10,36,83,0.2)] sm:p-8">
            <div className="flex flex-col items-center">
              <div className="w-full max-w-[280px] rounded-2xl bg-[#0A2453] px-5 py-3.5 text-center text-white shadow-md">
                <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-sky-200/80">
                  Owner Command Account
                </p>
                <p className="mt-0.5 text-[15px] font-extrabold">Pharma Group HQ</p>
              </div>
              <div className="h-7 w-0.5 bg-[#B6D2F7]" />
              <div className="h-0.5 w-[72%] bg-[#B6D2F7]" />
              <div className="grid w-full grid-cols-1 gap-5 pt-0 sm:grid-cols-2">
                {[
                  {
                    company: "Company A · Retail Pvt Ltd",
                    gst: "Isolated GST & Ledger",
                    branches: ["Main Market Branch", "Hospital Square Store"],
                  },
                  {
                    company: "Company B · Wholesale LLP",
                    gst: "Isolated GST & Ledger",
                    branches: ["Central Depot", "City Distribution Hub"],
                  },
                ].map((c) => (
                  <div key={c.company} className="flex flex-col items-center">
                    <div className="h-6 w-0.5 bg-[#B6D2F7]" />
                    <div className="w-full rounded-2xl border border-[#CFE2FA] bg-[#EEF5FF] p-4 text-center">
                      <Building2 size={18} className="mx-auto text-[#1565D8]" />
                      <p className="mt-1.5 text-[13.5px] font-extrabold text-[#0A2453]">{c.company}</p>
                      <p className="text-[11px] font-semibold text-[#526582]">{c.gst}</p>
                    </div>
                    <div className="mt-3 w-full space-y-2">
                      {c.branches.map((b) => (
                        <div
                          key={b}
                          className="flex items-center justify-between rounded-xl border border-[#DCE8F8] bg-[#F9FCFF] px-3.5 py-2 text-[12.5px] font-semibold text-[#1E3354]"
                        >
                          <span className="flex items-center gap-2">
                            <Store size={14} className="text-[#1565D8]" />
                            {b}
                          </span>
                          <span className="rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-bold text-[#0E5B33]">
                            Live
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
