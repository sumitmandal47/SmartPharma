"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ReceiptText } from "lucide-react";

const FINANCIAL_TABS = [
  {
    id: "gst",
    label: "GST Billing",
    title: "Automated Tax Splits & Filing-Ready Registers",
    desc: "Every retail and wholesale invoice calculates CGST, SGST, or IGST automatically with HSN summaries ready for your accountant.",
    points: [
      "Thermal counter receipts & A4 wholesale tax invoices",
      "HSN-wise tax summary exports without manual spreadsheets",
      "Clean credit note and sales return adjustments",
    ],
  },
  {
    id: "ledgers",
    label: "Party Ledgers",
    title: "Clear Receivables, Payables & Aging Visibility",
    desc: "Track what regular customers owe and what suppliers are due from one organized ledger view per company.",
    points: [
      "Automated party ledger updates after every bill or receipt",
      "30/60/90-day outstanding aging buckets",
      "Credit limit safeguards before dispatching bulk orders",
    ],
  },
  {
    id: "reconciliation",
    label: "Reconciliation",
    title: "Daily Closing & Margin Confidence",
    desc: "Close each counter faster with payment-mode breakdowns across cash, UPI, card, and credit plus batch-level profit tracking.",
    points: [
      "Shift-wise and branch-wise daily collection summaries",
      "Purchase-vs-sale rate checks protecting distributor margins",
      "Audit-friendly transaction logs for every user",
    ],
  },
] as const;

export default function FinancialManagement() {
  const [finTab, setFinTab] = useState<(typeof FINANCIAL_TABS)[number]["id"]>("gst");
  const activeFin = FINANCIAL_TABS.find((t) => t.id === finTab) ?? FINANCIAL_TABS[0];

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
            <ReceiptText size={14} /> Billing &amp; Financial Management
          </span>
          <h2 className="mt-2 text-[1.75rem] font-extrabold text-[#0A2453] sm:text-[2.2rem]">
            Clean Books, Compliant Tax Breaks, Zero Guesswork
          </h2>
          <div className="mt-7 inline-flex flex-wrap justify-center gap-2 rounded-full border border-[#DCE8F8] bg-[#EEF5FF] p-1.5">
            {FINANCIAL_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFinTab(t.id)}
                className={`rounded-full px-5 py-2 text-[13.5px] font-bold transition cursor-pointer ${
                  finTab === t.id ? "bg-[#1565D8] text-white shadow-sm" : "text-[#304769] hover:text-[#1565D8]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeFin.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mt-8 grid grid-cols-1 gap-6 rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF] p-7 sm:p-9 md:grid-cols-[1.05fr_0.95fr] md:items-center"
          >
            <div>
              <h3 className="text-[1.45rem] font-extrabold text-[#0A2453]">{activeFin.title}</h3>
              <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#455A79]">{activeFin.desc}</p>
            </div>
            <ul className="space-y-2.5 rounded-2xl bg-white p-5 ring-1 ring-[#DCE8F8]">
              {activeFin.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-[13.5px] font-semibold text-[#1E3354]">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#13A65E]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
