"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Pill, Search } from "lucide-react";

interface MedicineItem {
  id: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  dosageForm: string;
  packSize: string;
  schedule: string;
  mrp: number;
  gstPercent: number;
  hsnCode: string;
}

export default function StaffMedicineSearchClient() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<MedicineItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const res = await fetch(
        `/api/medicines/search?q=${encodeURIComponent(query.trim())}&limit=30`,
        { cache: "no-store" }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Search failed.");
      setItems(json.medicines ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-[#0284C7]">
          <Pill size={22} />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A2453]">
            Medicine Search
          </h1>
          <p className="text-sm text-[#526582]">
            Search master catalog by brand, generic composition, or manufacturer.
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2.5">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Paracetamol, Dolo, Cipla..."
            className="w-full rounded-xl border border-[#DCE8F8] bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F3372] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1565D8] disabled:opacity-60 cursor-pointer"
        >
          {loading && <Loader2 size={15} className="animate-spin" />}
          Search
        </button>
      </form>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {searched && !loading && (
        <div className="overflow-hidden rounded-2xl border border-[#DCE8F8] bg-white shadow-sm">
          {items.length === 0 ? (
            <p className="p-10 text-center text-sm text-[#6E84A3]">
              No matching medicines found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E6EFFA] bg-[#F8FBFF] text-[11px] font-bold uppercase tracking-wider text-[#6E84A3]">
                  <tr>
                    <th className="px-5 py-3">Brand</th>
                    <th className="px-5 py-3">Generic</th>
                    <th className="px-5 py-3">Manufacturer</th>
                    <th className="px-5 py-3">Pack</th>
                    <th className="px-5 py-3">Schedule</th>
                    <th className="px-5 py-3">MRP</th>
                    <th className="px-5 py-3">GST</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF5FF]">
                  {items.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F8FBFF]/60">
                      <td className="px-5 py-3 font-bold text-[#0A2453]">
                        {m.brandName}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#526582]">
                        {m.genericName}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#526582]">
                        {m.manufacturer}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#526582]">
                        {m.packSize}
                      </td>
                      <td className="px-5 py-3 text-xs font-semibold text-[#0284C7]">
                        {m.schedule}
                      </td>
                      <td className="px-5 py-3 font-bold text-[#0A2453]">
                        ₹{m.mrp.toFixed(2)}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#526582]">
                        {m.gstPercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
