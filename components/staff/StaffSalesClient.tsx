"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Loader2, ReceiptText } from "lucide-react";

interface SaleRow {
  id: string;
  invoiceNo: string;
  customerName: string | null;
  customerPhone: string | null;
  paymentMode: string;
  summary: { totalItems: number; totalQty: number; grandTotal: number };
  createdAt: string;
}

export default function StaffSalesClient() {
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/retail/sales?limit=50", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load sales.");
        return json.sales as SaleRow[];
      })
      .then((rows) => {
        if (active) setSales(rows ?? []);
      })
      .catch((err) => {
        if (active)
          setError(err instanceof Error ? err.message : "Failed to load sales.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-[#0284C7]">
          <ReceiptText size={22} />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A2453]">
            Branch Sales
          </h1>
          <p className="text-sm text-[#526582]">
            Retail invoices strictly scoped to your assigned branch.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#DCE8F8] bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center p-12 text-sm text-[#526582]">
            <Loader2 size={18} className="mr-2 animate-spin text-[#0EA5E9]" />
            Loading branch sales...
          </div>
        ) : sales.length === 0 ? (
          <p className="p-10 text-center text-sm text-[#6E84A3]">
            No retail sales recorded for your assigned branch yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E6EFFA] bg-[#F8FBFF] text-[11px] font-bold uppercase tracking-wider text-[#6E84A3]">
                <tr>
                  <th className="px-5 py-3">Invoice</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Mode</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF5FF]">
                {sales.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F8FBFF]/60">
                    <td className="px-5 py-3 font-mono text-xs font-bold text-[#0284C7]">
                      {s.invoiceNo}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#0A2453]">
                      {s.customerName || "Walk-in Customer"}
                    </td>
                    <td className="px-5 py-3 text-xs font-bold text-[#526582]">
                      {s.paymentMode}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#526582]">
                      {s.summary.totalQty}
                    </td>
                    <td className="px-5 py-3 font-bold text-[#0A2453]">
                      ₹{s.summary.grandTotal.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#6E84A3]">
                      {new Date(s.createdAt).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
