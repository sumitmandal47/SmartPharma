"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Barcode,
  CreditCard,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";

interface PosItem {
  id: string;
  name: string;
  batch: string;
  expiry: string;
  gst: number;
  mrp: number;
  qty: number;
  rack: string;
}

const INITIAL_CART: PosItem[] = [
  {
    id: "dolo",
    name: "Dolo 650mg Strip (15 Tabs)",
    batch: "DL-409B",
    expiry: "08/2027",
    gst: 12,
    mrp: 34,
    qty: 2,
    rack: "A-04",
  },
  {
    id: "pan40",
    name: "Pan 40mg Tablet (15 Tabs)",
    batch: "PN-118C",
    expiry: "11/2027",
    gst: 12,
    mrp: 155,
    qty: 1,
    rack: "B-11",
  },
  {
    id: "azee",
    name: "Azee 500mg Tablet (5 Tabs)",
    batch: "AZ-872A",
    expiry: "04/2027",
    gst: 12,
    mrp: 132,
    qty: 1,
    rack: "C-02",
  },
];

const QUICK_ADD_ITEMS: Omit<PosItem, "qty">[] = [
  {
    id: "allegra",
    name: "Allegra 120mg (10 Tabs)",
    batch: "AL-294",
    expiry: "09/2027",
    gst: 12,
    mrp: 215,
    rack: "B-07",
  },
  {
    id: "ors",
    name: "Electral ORS 21.8g Sachet",
    batch: "OR-601",
    expiry: "01/2028",
    gst: 12,
    mrp: 22,
    rack: "D-01",
  },
];

export default function RetailPosBilling() {
  const [cart, setCart] = useState<PosItem[]>(INITIAL_CART);
  const [paymentMode, setPaymentMode] = useState<"UPI" | "Card" | "Cash">("UPI");

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const addQuickItem = (item: Omit<PosItem, "qty">) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const subtotal = cart.reduce((acc, item) => acc + item.mrp * item.qty, 0);
  const discount = Math.round(subtotal * 0.05 * 100) / 100;
  const grandTotal = subtotal - discount;

  return (
    <section
      id="smart-pos-billing"
      className="bg-white py-16 sm:py-22"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.86fr_1.14fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5FF] px-3.5 py-1 text-[12.5px] font-bold text-[#1565D8]">
              <ReceiptText size={14} /> Smart POS Billing
            </span>
            <h2 className="mt-4 text-[1.9rem] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#0A2453] sm:text-[2.35rem]">
              Complete Counter Bills in Seconds — Not Minutes
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.68] text-[#455A79]">
              Keep queues moving during peak clinic hours with keyboard-first billing, instant barcode scans, automatic FIFO batch selection, and one-click GST thermal or A4 invoices.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {[
                {
                  icon: ScanLine,
                  title: "Barcode & Salt Search",
                  desc: "Find any brand or generic salt in two keystrokes.",
                },
                {
                  icon: Printer,
                  title: "Thermal & A4 Formats",
                  desc: "Print GST-ready receipts or share on WhatsApp.",
                },
                {
                  icon: CreditCard,
                  title: "Split Payments",
                  desc: "Accept cash, UPI, card, or customer khata credit.",
                },
                {
                  icon: ShieldCheck,
                  title: "Auto Batch Lock",
                  desc: "Prevents accidentally billing expired stock.",
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF] p-4 transition hover:border-[#1565D8]/40 hover:bg-white"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1565D8] ring-1 ring-[#DCE8F8]">
                      <Icon size={17} />
                    </span>
                    <h3 className="mt-3 text-[14.5px] font-extrabold text-[#0A2453]">
                      {feat.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-[1.5] text-[#526582]">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-bold text-[#526582]">
              <span className="rounded-md border border-[#CFE2FA] bg-[#F4F9FF] px-2.5 py-1 text-[#0A2453]">
                F2 Search
              </span>
              <span className="rounded-md border border-[#CFE2FA] bg-[#F4F9FF] px-2.5 py-1 text-[#0A2453]">
                F4 Alternate
              </span>
              <span className="rounded-md border border-[#CFE2FA] bg-[#F4F9FF] px-2.5 py-1 text-[#0A2453]">
                F9 Save &amp; Print
              </span>
              <span className="rounded-md border border-[#CFE2FA] bg-[#F4F9FF] px-2.5 py-1 text-[#0A2453]">
                Esc Hold Bill
              </span>
            </div>
          </div>

          {/* Interactive POS Counter Preview */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45 }}
            className="overflow-hidden rounded-[26px] border border-[#CFE2FA] bg-white shadow-[0_26px_60px_-28px_rgba(10,36,83,0.28)]"
          >
            {/* POS Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0A2453] px-5 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1565D8]">
                  <Barcode size={17} />
                </span>
                <div>
                  <p className="text-[13px] font-extrabold leading-tight">
                    Counter #01 · Live POS Preview
                  </p>
                  <p className="text-[11px] text-sky-200/80">
                    Bill #RET-2026-0418 · Try adjusting items
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#13A65E]/20 px-3 py-1 text-[11px] font-bold text-[#7CF0B4] ring-1 ring-[#13A65E]/40">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />
                GST Ready
              </span>
            </div>

            {/* Quick Add Row */}
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E6EFFA] bg-[#F6FAFF] px-5 py-3">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#526582]">
                <Search size={13.5} className="text-[#1565D8]" /> Quick add:
              </span>
              {QUICK_ADD_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => addQuickItem(item)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#CFE2FA] bg-white px-3 py-1 text-[12px] font-bold text-[#1565D8] transition hover:bg-[#1565D8] hover:text-white cursor-pointer"
                >
                  <Plus size={12} /> {item.name.split(" ")[0]} (₹{item.mrp})
                </button>
              ))}
            </div>

            {/* Cart Table */}
            <div className="divide-y divide-[#EDF3FB] px-5 py-2">
              {cart.length === 0 ? (
                <div className="py-10 text-center text-sm font-medium text-[#526582]">
                  Cart is empty — click a quick-add medicine above to rebuild the bill.
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-extrabold text-[#0A2453]">
                        {item.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#526582]">
                        <span className="rounded bg-[#EEF5FF] px-1.5 py-0.5 text-[#1565D8]">
                          Batch {item.batch}
                        </span>
                        <span>Exp {item.expiry}</span>
                        <span>• Rack {item.rack}</span>
                        <span>• GST {item.gst}%</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center rounded-lg border border-[#DCE8F8] bg-[#F8FBFF]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.name}`}
                          onClick={() => updateQty(item.id, -1)}
                          className="p-1.5 text-[#0A2453] hover:bg-[#E7F1FD] cursor-pointer"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-7 text-center text-[12.5px] font-extrabold text-[#0A2453]">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.name}`}
                          onClick={() => updateQty(item.id, 1)}
                          className="p-1.5 text-[#0A2453] hover:bg-[#E7F1FD] cursor-pointer"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <p className="w-16 text-right text-[14px] font-extrabold text-[#0A2453]">
                        ₹{(item.mrp * item.qty).toFixed(2)}
                      </p>

                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => updateQty(item.id, -item.qty)}
                        className="rounded-lg p-1.5 text-[#7A8EA9] transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Totals & Payment Mode */}
            <div className="border-t border-[#E6EFFA] bg-[#F8FBFF] px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#526582]">
                    Payment Mode
                  </p>
                  <div className="mt-2 inline-flex rounded-xl border border-[#DCE8F8] bg-white p-1">
                    {(["UPI", "Card", "Cash"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setPaymentMode(mode)}
                        className={`rounded-lg px-3 py-1 text-[12px] font-bold transition cursor-pointer ${
                          paymentMode === mode
                            ? "bg-[#1565D8] text-white"
                            : "text-[#455A79] hover:bg-[#EEF5FF]"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[12px] font-semibold text-[#526582]">
                    Subtotal ₹{subtotal.toFixed(2)} · 5% Member Disc −₹{discount.toFixed(2)}
                  </p>
                  <p className="mt-0.5 text-[1.55rem] font-extrabold tracking-[-0.02em] text-[#0A2453]">
                    ₹{grandTotal.toFixed(2)}
                  </p>
                  <p className="inline-flex items-center gap-1 text-[11px] font-bold text-[#13A65E]">
                    <Sparkles size={12} /> Ready via {paymentMode} · Incl. GST
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
