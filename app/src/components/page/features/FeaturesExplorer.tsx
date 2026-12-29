"use client";

import { useState } from "react";
import { FEATURE_CATEGORIES, FEATURE_LIST, type FeatureCategory } from "./featuresData";
import FeatureModuleSection from "./FeatureModuleSection";

export default function FeaturesExplorer() {
  const [activeCategory, setActiveCategory] = useState<FeatureCategory>("all");

  const visibleFeatures =
    activeCategory === "all"
      ? FEATURE_LIST
      : FEATURE_LIST.filter((f) => f.category === activeCategory);

  return (
    <>
      <div className="sticky top-[76px] z-30 border-b border-[#DCE8F8] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center gap-2 overflow-x-auto px-4 py-3.5 sm:px-6 lg:px-8">
          {FEATURE_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-[13.5px] font-bold transition cursor-pointer ${
                  active
                    ? "bg-[#1565D8] text-white shadow-sm"
                    : "bg-[#F4F8FF] text-[#304769] hover:bg-[#E7F1FD] hover:text-[#1565D8]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1280px] divide-y divide-[#E3EEFB] px-4 sm:px-6 lg:px-8">
          {visibleFeatures.map((feature, index) => (
            <FeatureModuleSection key={feature.id} feature={feature} index={index} />
          ))}
        </div>
      </section>
    </>
  );
}
