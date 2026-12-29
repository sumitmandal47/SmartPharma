"use client";

import { useMemo, useState } from "react";
import { FAQ_CATEGORIES } from "./faqData";
import FaqHero from "./FaqHero";
import FaqAccordionList from "./FaqAccordionList";

export default function FaqInteractiveShell() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_CATEGORIES.filter((cat) => selectedCategory === "all" || cat.id === selectedCategory)
      .map((cat) => ({
        ...cat,
        items: q
          ? cat.items.filter(
              (item) =>
                item.q.toLowerCase().includes(q) ||
                item.a.toLowerCase().includes(q) ||
                cat.title.toLowerCase().includes(q)
            )
          : cat.items,
      }))
      .filter((cat) => cat.items.length > 0);
  }, [query, selectedCategory]);

  return (
    <>
      <FaqHero
        query={query}
        onQueryChange={setQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
      <FaqAccordionList
        categories={filteredCategories}
        query={query}
        selectedCategory={selectedCategory}
        onReset={() => {
          setQuery("");
          setSelectedCategory("all");
        }}
      />
    </>
  );
}
