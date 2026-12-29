"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { FaqCategory } from "./faqData";

interface FaqAccordionListProps {
  categories: readonly FaqCategory[];
  query: string;
  selectedCategory: string;
  onReset: () => void;
}

export default function FaqAccordionList({
  categories,
  query,
  selectedCategory,
  onReset,
}: FaqAccordionListProps) {
  const [openKey, setOpenKey] = useState<string | null>("general-0");
  const totalMatches = categories.reduce((sum, c) => sum + c.items.length, 0);

  return (
    <section className="py-14 sm:py-18">
      <div className="mx-auto max-w-[920px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between text-[13px] font-semibold text-[#526582]">
          <span>
            Showing <strong className="text-[#0A2453]">{totalMatches}</strong>{" "}
            {totalMatches === 1 ? "answer" : "answers"}
            {query.trim() ? ` for "${query.trim()}"` : ""}
          </span>
          {(query || selectedCategory !== "all") && (
            <button type="button" onClick={onReset} className="font-bold text-[#1565D8] hover:underline cursor-pointer">
              Reset filters
            </button>
          )}
        </div>

        {categories.length === 0 ? (
          <div className="rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF] p-12 text-center">
            <p className="text-[17px] font-extrabold text-[#0A2453]">No matching questions found</p>
            <p className="mt-2 text-[14px] text-[#526582]">Try a different keyword or reach out to our team directly.</p>
            <Link href="/contact" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1565D8] px-5 py-2.5 text-[14px] font-bold text-white">
              Ask Our Team <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="space-y-11">
            {categories.map((cat) => (
              <div key={cat.id} id={cat.id} className="scroll-mt-[100px]">
                <div className="mb-4 border-b border-[#E3EEFB] pb-3">
                  <h2 className="text-[1.4rem] font-extrabold text-[#0A2453]">{cat.title}</h2>
                  <p className="mt-1 text-[13.5px] text-[#526582]">{cat.description}</p>
                </div>
                <div className="space-y-3">
                  {cat.items.map((item, idx) => {
                    const key = `${cat.id}-${idx}`;
                    const isOpen = openKey === key;
                    return (
                      <div
                        key={key}
                        className={`overflow-hidden rounded-2xl border transition ${
                          isOpen ? "border-[#9EC4F6] bg-[#F8FBFF]" : "border-[#DCE8F8] bg-white"
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenKey(isOpen ? null : key)}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-bold text-[#0A2453] cursor-pointer"
                        >
                          <span>{item.q}</span>
                          <ChevronDown size={18} className={`shrink-0 text-[#1565D8] transition-transform ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <p className="border-t border-[#E3EEFB] px-5 py-4 text-[14.5px] leading-[1.65] text-[#455A79]">
                                {item.a}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
