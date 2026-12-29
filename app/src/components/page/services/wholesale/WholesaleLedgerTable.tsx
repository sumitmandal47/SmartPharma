"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, FileSpreadsheet, Send } from "lucide-react";

type AgingFilter = "All" | "0-30 Days" | "31-60 Days" | "60+ Days";

interface LedgerRow {
  party: string;
  route: string;
  creditLimit: string;
  due: string;
  bucket: Exclude<AgingFilter, "All">;
  status: "Healthy" | "Follow Up" | "Overdue";
  lastPayment: string;
}

const LEDGER_ROWS: LedgerRow[] = [
  {
    party: "Shree Ganesh Medicals",
    route: "Central Market",
    creditLimit: "₹2,50,000",
    due: "₹48,200",
    bucket: "0-30 Days",
    status: "Healthy",
    lastPayment: "18 Dec 2026",
  },
  {
    party: "CarePlus Pharmacy Hub",
    route: "Station Road",
    creditLimit: "₹4,00,000",
    due: "₹1,12,450",
    bucket: "31-60 Days",
    status: "Follow Up",
    lastPayment: "21 Nov 2026",
  },
  {
    party: "Lifeline Chemist & Druggist",
    route: "Hospital Square",
    creditLimit: "₹1,80,000",
    due: "₹94,600",
    bucket: "60+ Days",
    status: "Overdue",
    lastPayment: "04 Oct 2026",
  },
  {
    party: "Arogya Retail Chain",
    route: "Ring Road East",
    creditLimit: "₹5,00,000",
    due: "₹1,36,800",
    bucket: "0-30 Days",
    status: "Healthy",
    lastPayment: "26 Dec 2026",
  },
  {
    party: "City Wellness Medicos",
    route: "Civil Lines",
    creditLimit: "₹2,00,000",
    due: "₹73,100",
    bucket: "31-60 Days",
    status: "Follow Up",
    lastPayment: "12 Nov 2026",
  },
];

const FILTERS: AgingFilter[] = ["All", "0-30 Days", "31-60 Days", "60+ Days"];

export default function WholesaleLedgerTable() {
  const [filter, setFilter] = useState<AgingFilter>("All");

  const visibleRows =
    filter === "All"
      ? LEDGER_ROWS
      : LEDGER_ROWS.filter((row) => row.bucket === filter);

  return (
    <div className="overflow-hidden rounded-3xl border border-[#DCE8F8] bg-white shadow-[0_22px_50px_-28px_rgba(10,36,83,0.22)]">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3EEFB] bg-[#0A2453] px-6 py-4 text-white">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/12 text-[#93C5FD]">
            <FileSpreadsheet size={18} />
          </span>
          <div>
            <p className="text-[14px] font-extrabold">
              Live Party Outstanding Aging Ledger
            </p>
            <p className="text-[11.5px] text-sky-200/80">
              Filter by aging slab to preview credit discipline controls
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                filter === tab
                  ? "bg-white text-[#0A2453]"
                  : "bg-white/10 text-sky-100 hover:bg-white/20"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-[13.5px]">
          <thead className="border-b border-[#E6EFFA] bg-[#F6FAFF] text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-[#526582]">
            <tr>
              <th className="px-6 py-3.5">Retailer / Party</th>
              <th className="px-4 py-3.5">Route</th>
              <th className="px-4 py-3.5">Credit Limit</th>
              <th className="px-4 py-3.5">Outstanding</th>
              <th className="px-4 py-3.5">Aging</th>
              <th className="px-4 py-3.5">Last Payment</th>
              <th className="px-6 py-3.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF3FA]">
            {visibleRows.map((row) => {
              const badge =
                row.status === "Healthy"
                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                  : row.status === "Follow Up"
                  ? "bg-amber-50 text-amber-800 ring-amber-200"
                  : "bg-red-50 text-red-700 ring-red-200";
              return (
                <tr
                  key={row.party}
                  className="transition-colors hover:bg-[#F8FBFF]"
                >
                  <td className="px-6 py-4 font-extrabold text-[#0A2453]">
                    {row.party}
                  </td>
                  <td className="px-4 py-4 font-medium text-[#526582]">
                    {row.route}
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#1E3354]">
                    {row.creditLimit}
                  </td>
                  <td className="px-4 py-4 font-extrabold text-[#0A2453]">
                    {row.due}
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#526582]">
                    {row.bucket}
                  </td>
                  <td className="px-4 py-4 font-medium text-[#526582]">
                    {row.lastPayment}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${badge}`}
                    >
                      {row.status === "Healthy" ? (
                        <CheckCircle2 size={12} />
                      ) : row.status === "Overdue" ? (
                        <AlertCircle size={12} />
                      ) : (
                        <Send size={11} />
                      )}
                      {row.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
