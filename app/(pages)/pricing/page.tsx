import PricingCta from "@/app/src/components/page/pricing/PricingCta";
import PricingFaq from "@/app/src/components/page/pricing/PricingFaq";
import PricingInteractiveShell from "@/app/src/components/page/pricing/PricingInteractiveShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing – Smart Pharma Ultimate Plan | Smart Pharma Network",
  description:
    "One powerful Smart Pharma Ultimate Plan to manage retail, wholesale, inventory, multiple companies and branches. Up to 3 users included free, ₹500 per extra user/month, and flexible 3, 6, or 12 month subscriptions.",
};

export default function PricingPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <PricingInteractiveShell   />
      <PricingFaq />
      <PricingCta />
    </main>
  );
}
