import type { Metadata } from "next";
import FaqInteractiveShell from "../src/components/page/faq/FaqInteractiveShell";
import FaqCta from "../src/components/page/faq/FaqCta";

export const metadata: Metadata = {
  title: "FAQ | Smart Pharma Network",
  description:
    "Search answers about Smart Pharma Network features, retail and wholesale billing, multi-company setup, illustrative pricing, security, and customer support.",
};

export default function FaqPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <FaqInteractiveShell />
      <FaqCta />
    </main>
  );
}
