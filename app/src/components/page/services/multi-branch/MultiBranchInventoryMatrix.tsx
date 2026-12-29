"use client";

import { useState } from "react";
import { Building2, Search } from "lucide-react";

const BRANCH_INVENTORY = [
  {
    medicine: "Telma 40mg (30 Tabs)",
    sku: "TEL-40",
    hq: 420,
    mainMarket: 64,
    hospitalSq: 18,
    airportRd: 95,
  },
  {
    medicine: "Augmentin 625 Duo",
    sku: "AUG-625",
    hq: 310,
    mainMarket: 12,
    hospitalSq: 48,
    airportRd: 72,
  },
  {
    medicine: "Pan 40mg Strip",
    sku: "PAN-40",
    hq: 680,
    mainMarket: 110,
    hospitalSq: 84,
    airportRd: 42,
  },
  {
    medicine: "Azee 500mg Tablet",
    sku: "AZE-500",
    hq: 240,
    mainMarket: 38,
    hospitalSq: 6,
    airportRd: 51,
  },
];

function QtyBadge({ qty }: { qty: number }) {
  const tone =
    qty <= 15
      ? "bg-red-50 text-red-700 ring-red-200"
      : qty <= 45
      ? "bg-amber-50 text-amber-800 ring-amber-200"
      : "bg-emerald-50 text-emerald-700 ring-emerald-200";
  return (
    <span
      className={`inline-flex min-w-[54px] items-center justify-center rounded-lg px-2.5 py-1 text-[12.5px] font-extrabold ring-1 ${tone}`}
    >
      {qty}
    </span>
  );
}

export default function MultiBranchInventoryMatrix() {
  const [search, setSearch] = useState("");

  const filtered = BRANCH_INVENTORY.filter(
    (item) =>
      item.medicine.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="overflow-hidden rounded-3xl border border-[#CBE2F6] bg-white shadow-[0_22px_50px_-28px_rgba(2,132,199,0.22)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3EEFB] bg-[#F2F9FF] px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0284C7] text-white">
            <Building2 size={18} />
          </span>
          <div>
            <p className="text-[14px] font-extrabold text-[#0A2453]">
              Centralized Stock Visibility Matrix
            </p>
            <p className="text-[11.5px] font-semibold text-[#526582]">
              Live quantities across warehouse &amp; retail stores
            </p>
          </div>
        </div>

        <label className="relative flex w-full items-center sm:w-[250px]">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 text-[#6B82A3]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter medicine or SKU..."
            aria-label="Filter centralized inventory"
            className="w-full rounded-xl border border-[#CFE2FA] bg-white py-2 pl-9 pr-3 text-[13px] font-medium text-[#0A2453] outline-none placeholder:text-[#7A8EA9] focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20"
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-[13.5px]">
          <thead className="border-b border-[#E6EFFA] bg-white text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-[#526582]">
            <tr>
              <th className="px-6 py-3.5">Medicine / SKU</th>
              <th className="px-4 py-3.5 text-center">Central Godown</th>
              <th className="px-4 py-3.5 text-center">Main Market</th>
              <th className="px-4 py-3.5 text-center">Hospital Square</th>
              <th className="px-6 py-3.5 text-center">Airport Road</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF3FA]">
            {filtered.map((item) => (
              <tr
                key={item.sku}
                className="transition-colors hover:bg-[#F8FBFF]"
              >
                <td className="px-6 py-4">
                  <p className="font-extrabold text-[#0A2453]">
                    {item.medicine}
                  </p>
                  <p className="text-[11px] font-semibold text-[#64748B]">
                    SKU: {item.sku}
                  </p>
                </td>
                <td className="px-4 py-4 text-center">
                  <QtyBadge qty={item.hq} />
                </td>
                <td className="px-4 py-4 text-center">
                  <QtyBadge qty={item.mainMarket} />
                </td>
                <td className="px-4 py-4 text-center">
                  <QtyBadge qty={item.hospitalSq} />
                </td>
                <td className="px-6 py-4 text-center">
                  <QtyBadge qty={item.airportRd} />
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-8 text-center text-sm font-medium text-[#526582]"
                >
                  No matching SKUs in the preview matrix.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
