"use client";

import { HelpCircle, Search, X } from "lucide-react";
import { FAQ_CATEGORIES } from "./faqData";

interface FaqHeroProps {
  query: string;
  onQueryChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

export default function FaqHero({
  query,
  onQueryChange,
  selectedCategory,
  onCategoryChange,
}: FaqHeroProps) {
  return (
    <section className="border-b border-[#DCE8F8] bg-gradient-to-b from-[#EBF4FF] via-[#F6FAFF] to-white py-16 sm:py-20">
      <div className="mx-auto max-w-[820px] px-4 text-center sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[12.5px] font-bold text-[#1565D8] ring-1 ring-[#CFE2FA]">
          <HelpCircle size={14} /> Help &amp; Knowledge Base
        </span>
        <h1 className="mt-5 text-[2.2rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0A2453] sm:text-[3rem]">
          Frequently Asked Questions
        </h1>
        <p className="mx-auto mt-3.5 max-w-[600px] text-[16px] leading-[1.6] text-[#455A79]">
          Clear answers about features, retail &amp; wholesale workflows, multi-company setup, security, pricing, and support.
        </p>

        <div className="relative mx-auto mt-8 max-w-[600px]">
          <Search size={19} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6B82A3]" />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search questions (e.g., GST, batch, multi-branch, pricing)..."
            aria-label="Search frequently asked questions"
            className="w-full rounded-2xl border border-[#CFE2FA] bg-white py-3.5 pr-11 pl-12 text-[15px] font-medium text-[#0A2453] shadow-[0_12px_28px_-14px_rgba(10,36,83,0.18)] outline-none focus:border-[#1565D8] focus:ring-2 focus:ring-[#1565D8]/20"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onQueryChange("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-[#526582] hover:bg-[#EEF5FF] cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => onCategoryChange("all")}
            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-bold transition cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#1565D8] text-white"
                : "bg-white text-[#304769] ring-1 ring-[#DCE8F8] hover:text-[#1565D8]"
            }`}
          >
            All Topics
          </button>
          {FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-bold transition cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-[#1565D8] text-white"
                  : "bg-white text-[#304769] ring-1 ring-[#DCE8F8] hover:text-[#1565D8]"
              }`}
            >
              {cat.title.replace(" Questions", "")}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
